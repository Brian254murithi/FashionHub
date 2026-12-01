"""
M-Pesa Daraja API integration service.
Handles STK Push, callback processing, and transaction status queries.
"""
import os
import base64
import datetime
import requests
from django.conf import settings
from .models import Payment, Order


class MpesaService:
    """Service class for M-Pesa Daraja API integration."""

    def __init__(self):
        self.consumer_key = settings.MPESA_CONSUMER_KEY
        self.consumer_secret = settings.MPESA_CONSUMER_SECRET
        self.passkey = settings.MPESA_PASSKEY
        self.shortcode = settings.MPESA_SHORTCODE
        self.callback_url = settings.MPESA_CALLBACK_URL
        self.base_url = settings.MPESA_BASE_URL

    def get_access_token(self):
        """Get OAuth access token from Daraja API."""
        if not self.consumer_key or not self.consumer_secret:
            return None

        url = f"{self.base_url}/oauth/v1/generate?grant_type=client_credentials"
        try:
            response = requests.get(
                url,
                auth=(self.consumer_key, self.consumer_secret),
                timeout=30
            )
            response.raise_for_status()
            return response.json().get('access_token')
        except requests.RequestException as e:
            print(f"M-Pesa token error: {e}")
            return None

    def generate_password(self):
        """Generate M-Pesa API password."""
        timestamp = datetime.datetime.now().strftime('%Y%m%d%H%M%S')
        data = f"{self.shortcode}{self.passkey}{timestamp}"
        encoded = base64.b64encode(data.encode()).decode()
        return encoded, timestamp

    @staticmethod
    def format_phone_number(phone):
        """Format phone number to M-Pesa format (254XXXXXXXXX)."""
        phone = phone.replace(' ', '').replace('-', '')
        if phone.startswith('+'):
            phone = phone[1:]
        if phone.startswith('0'):
            phone = '254' + phone[1:]
        return phone

    def stk_push(self, phone_number, amount, account_reference, transaction_desc):
        """Initiate STK Push to customer's phone."""
        access_token = self.get_access_token()
        if not access_token:
            return {
                'success': False,
                'error': 'Unable to get M-Pesa access token. Check your Daraja credentials.'
            }

        password, timestamp = self.generate_password()
        formatted_phone = self.format_phone_number(phone_number)

        url = f"{self.base_url}/mpesa/stkpush/v1/processrequest"
        headers = {'Authorization': f'Bearer {access_token}'}
        payload = {
            'BusinessShortCode': self.shortcode,
            'Password': password,
            'Timestamp': timestamp,
            'TransactionType': 'CustomerPayBillOnline',
            'Amount': int(amount),
            'PartyA': formatted_phone,
            'PartyB': self.shortcode,
            'PhoneNumber': formatted_phone,
            'CallBackURL': self.callback_url,
            'AccountReference': account_reference,
            'TransactionDesc': transaction_desc,
        }

        try:
            response = requests.post(url, json=payload, headers=headers, timeout=30)
            result = response.json()

            if response.status_code == 200 and result.get('ResponseCode') == '0':
                return {
                    'success': True,
                    'merchant_request_id': result.get('MerchantRequestID'),
                    'checkout_request_id': result.get('CheckoutRequestID'),
                    'response_code': result.get('ResponseCode'),
                    'response_description': result.get('ResponseDescription'),
                    'customer_message': result.get('CustomerMessage'),
                }
            else:
                return {
                    'success': False,
                    'error': result.get('ResponseDescription', 'STK Push failed'),
                    'response_code': result.get('ResponseCode'),
                }
        except requests.RequestException as e:
            return {'success': False, 'error': str(e)}

    def query_stk_status(self, checkout_request_id):
        """Query the status of an STK Push transaction."""
        access_token = self.get_access_token()
        if not access_token:
            return {'success': False, 'error': 'Unable to get access token'}

        password, timestamp = self.generate_password()
        url = f"{self.base_url}/mpesa/stkpushquery/v1/query"
        headers = {'Authorization': f'Bearer {access_token}'}
        payload = {
            'BusinessShortCode': self.shortcode,
            'Password': password,
            'Timestamp': timestamp,
            'CheckoutRequestID': checkout_request_id,
        }

        try:
            response = requests.post(url, json=payload, headers=headers, timeout=30)
            result = response.json()
            return {
                'success': True,
                'response_code': result.get('ResponseCode'),
                'response_description': result.get('ResponseDescription'),
                'result_code': result.get('ResultCode'),
                'result_desc': result.get('ResultDesc'),
            }
        except requests.RequestException as e:
            return {'success': False, 'error': str(e)}

    def process_callback(self, callback_data):
        """Process M-Pesa callback data and update payment status."""
        try:
            stk_callback = callback_data['Body']['stkCallback']
            checkout_request_id = stk_callback.get('CheckoutRequestID')
            result_code = stk_callback.get('ResultCode')
            result_desc = stk_callback.get('ResultDesc')

            payment = Payment.objects.filter(
                mpesa_receipt_number=checkout_request_id
            ).first()

            if not payment:
                # Try finding by merchant request id
                payment = Payment.objects.filter(
                    transaction_id=checkout_request_id
                ).first()

            if payment:
                payment.response_data = callback_data
                if result_code == 0:
                    # Payment successful
                    metadata = stk_callback.get('CallbackMetadata', {}).get('Item', [])
                    receipt_number = None
                    for item in metadata:
                        if item.get('Name') == 'MpesaReceiptNumber':
                            receipt_number = item.get('Value')
                    payment.status = 'completed'
                    payment.mpesa_receipt_number = receipt_number or checkout_request_id
                    payment.save()

                    order = payment.order
                    order.payment_status = 'paid'
                    order.status = 'confirmed'
                    order.transaction_reference = receipt_number or checkout_request_id
                    order.save()
                else:
                    payment.status = 'failed'
                    payment.save()
                    order = payment.order
                    order.payment_status = 'failed'
                    order.save()

                return {'success': True, 'payment': payment}

            return {'success': False, 'error': 'Payment not found'}
        except (KeyError, TypeError) as e:
            return {'success': False, 'error': f'Invalid callback data: {str(e)}'}

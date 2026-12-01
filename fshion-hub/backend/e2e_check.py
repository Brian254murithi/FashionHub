"""Quick end-to-end smoke test for the FSHION HUB API."""
import re
import time
import requests

BASE = 'http://localhost:8000/api'
RESET_EMAIL = f'reset-smoke-{int(time.time())}@example.com'
results = []


def check(name, method, path, token=None, expected=200, **kwargs):
    headers = kwargs.pop('headers', {})
    if token:
        headers['Authorization'] = f'Bearer {token}'
    try:
        r = requests.request(method, BASE + path, headers=headers, timeout=20, **kwargs)
        ok = r.status_code == expected
        results.append((ok, name, f'{r.status_code}'))
        return r.json() if r.headers.get('content-type', '').startswith('application/json') else None
    except Exception as exc:
        results.append((False, name, repr(exc)))
        return None


# Public
check('Health', 'GET', '/health/')
check('Categories', 'GET', '/categories/')
check('Products', 'GET', '/products/')
check('Featured products', 'GET', '/products/featured/')
check('New arrivals', 'GET', '/products/new_arrivals/')
check('AI chat', 'POST', '/ai/chat/', json={'message': 'Show me hoodies'})
check('Newsletter', 'POST', '/newsletter/subscribe/', json={'email': 'smoke@example.com'})

# Auth
login = check('Customer login', 'POST', '/auth/login/',
              json={'email': 'customer@example.com', 'password': 'customer123'})
token = login['tokens']['access'] if login else None
refresh = login['tokens']['refresh'] if login else None
check('Token refresh', 'POST', '/auth/refresh/', json={'refresh': refresh})
check('Profile', 'GET', '/auth/profile/', token=token)

admin_login = check('Admin login', 'POST', '/auth/login/',
                    json={'email': 'admin@fshionhub.co.ke', 'password': 'admin123'})
admin_token = admin_login['tokens']['access'] if admin_login else None

# Cart
check('Get cart', 'GET', '/cart/', token=token)
check('Add to cart', 'POST', '/cart/add/', token=token,
      json={'product': 1, 'size': 'One Size', 'color': 'black', 'quantity': 1})
cart = check('Cart after add', 'GET', '/cart/', token=token)
item_id = cart['items'][0]['id'] if cart and cart['items'] else None
if item_id:
    check('Update cart item', 'POST', '/cart/update-item/', token=token,
          json={'item_id': item_id, 'quantity': 2})
    check('Remove cart item', 'POST', '/cart/remove-item/', token=token,
          json={'item_id': item_id})

# Orders / payments (ensure cart has an item)
check('Re-add to cart', 'POST', '/cart/add/', token=token,
      json={'product': 1, 'size': 'One Size', 'color': 'black', 'quantity': 1})
order = check('Create order', 'POST', '/orders/', token=token, expected=201, json={
    'customer_name': 'Smoke Test', 'customer_phone': '+254712345678',
    'customer_email': 'customer@example.com',
    'delivery_location': 'Nanyuki Town', 'order_notes': '',
    'subtotal': 2500, 'delivery_fee': 500, 'total_amount': 3000,
})
order_id = order['id'] if order else None
if order_id:
    payment = check('Initiate payment', 'POST', '/payments/initiate/',
                    json={'order_id': order_id, 'phone_number': '0712345678'})
    payment_id = payment.get('payment_id') if payment else None
    if payment_id:
        check('Payment status', 'GET', f'/payments/status/{payment_id}/', token=token)

# Admin
check('Dashboard stats', 'GET', '/dashboard/stats/', token=admin_token)
check('Admin products', 'GET', '/admin/products/', token=admin_token)
check('Admin categories', 'GET', '/admin/categories/', token=admin_token)
check('Admin orders', 'GET', '/admin/orders/', token=admin_token)
check('Admin users', 'GET', '/admin/users/', token=admin_token)

# Password reset flow on a throwaway account
check('Register reset-test user', 'POST', '/auth/register/', expected=201, json={
    'email': RESET_EMAIL, 'username': f'resetsmoke{int(time.time())}',
    'first_name': 'Reset', 'last_name': 'Smoke', 'password': 'OldPass123!',
    'phone': '+254700000001',
})
reset = check('Password reset request', 'POST', '/auth/password-reset/',
              json={'email': RESET_EMAIL})
if reset and reset.get('reset_url'):
    url = reset['reset_url']
    uid = re.search(r'uid=([^&]+)', url).group(1)
    tok = re.search(r'token=([^&]+)', url).group(1)
    check('Password reset confirm', 'POST', '/auth/password-reset/confirm/',
          json={'uid': uid, 'token': tok, 'new_password': 'NewPass123!'})
    check('Login with new password', 'POST', '/auth/login/',
          json={'email': RESET_EMAIL, 'password': 'NewPass123!'})

print('\n'.join(f"{'PASS' if ok else 'FAIL'} | {name} | {detail}"
                for ok, name, detail in results))
failed = sum(1 for ok, _, _ in results if not ok)
print(f'\n{len(results) - failed}/{len(results)} checks passed')

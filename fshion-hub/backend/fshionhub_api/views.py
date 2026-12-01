"""
Views for FSHION HUB API.
"""
from django.shortcuts import get_object_or_404
from django.db.models import Q, Sum, Count, Avg
from django.utils import timezone
from django.conf import settings
from django.contrib.auth import authenticate
from rest_framework import viewsets, status, generics
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from datetime import timedelta
from .mpesa_service import MpesaService

from .models import (
    User, Category, Product, ProductImage, Cart, CartItem,
    Order, OrderItem, Payment, Address, Review, NewsletterSubscriber
)
from .serializers import (
    UserSerializer, UserRegistrationSerializer, UserLoginSerializer,
    CategorySerializer, ProductListSerializer, ProductDetailSerializer,
    CartItemSerializer, CartItemCreateSerializer, CartSerializer,
    OrderSerializer, OrderCreateSerializer, PaymentSerializer,
    AddressSerializer, AddressCreateSerializer, ReviewSerializer,
    ReviewCreateSerializer, AdminProductSerializer
)


# ==================== AUTHENTICATION ====================

class RegisterView(generics.CreateAPIView):
    """Customer registration endpoint."""
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(generics.GenericAPIView):
    """Customer login endpoint."""
    serializer_class = UserLoginSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        password = serializer.validated_data['password']

        user = authenticate(request, username=email, password=password)
        if user is None:
            # Try with username if email auth fails
            try:
                user_obj = User.objects.get(email=email)
                user = authenticate(request, username=user_obj.username, password=password)
            except User.DoesNotExist:
                user = None

        if user is None:
            return Response(
                {'error': 'Invalid email or password'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """Customer logout endpoint."""
    try:
        refresh_token = request.data.get('refresh')
        if refresh_token:
            token = RefreshToken(refresh_token)
            token.blacklist()
        return Response({'message': 'Successfully logged out'})
    except Exception:
        return Response(status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    """Get current user profile."""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_request(request):
    """Request a password reset link using Django's signed token generator."""
    from django.conf import settings as django_settings
    from django.contrib.auth.tokens import default_token_generator
    from django.core.mail import send_mail
    from django.utils.encoding import force_bytes
    from django.utils.http import urlsafe_base64_encode

    email = str(request.data.get('email', '')).strip().lower()
    if not email:
        return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(email__iexact=email, is_active=True)
    except User.DoesNotExist:
        # Return success anyway to avoid email enumeration.
        return Response({'message': 'If an account exists, a reset link has been sent'})

    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    reset_url = f"{django_settings.FRONTEND_URL.rstrip('/')}/reset-password?uid={uid}&token={token}"

    try:
        send_mail(
            'Reset your FSHION HUB password',
            (
                f'Hi {user.first_name},\n\n'
                f'Use this link to reset your FSHION HUB password:\n{reset_url}\n\n'
                'This link expires in 3 days. If you did not request it, ignore this email.\n\n'
                '— FSHION HUB, Nanyuki, Kenya'
            ),
            django_settings.DEFAULT_FROM_EMAIL,
            [user.email],
            fail_silently=False,
        )
    except Exception:
        if not django_settings.DEBUG:
            return Response(
                {'error': 'Unable to send reset email. Please try again later.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    response_data = {'message': 'If an account exists, a reset link has been sent'}
    if django_settings.DEBUG:
        # Expose the link locally so the journey can be tested without an
        # external mail provider. Never returned in production.
        response_data['reset_url'] = reset_url
    return Response(response_data)


@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_confirm(request):
    """Set a new password after validating a signed reset token."""
    from django.contrib.auth.tokens import default_token_generator
    from django.utils.encoding import force_str
    from django.utils.http import urlsafe_base64_decode

    uidb64 = request.data.get('uid', '')
    token = request.data.get('token', '')
    new_password = request.data.get('new_password', '')

    if not uidb64 or not token or not new_password:
        return Response(
            {'error': 'uid, token and new_password are required'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if len(new_password) < 8:
        return Response(
            {'error': 'Password must be at least 8 characters long'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        user_id = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=user_id, is_active=True)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return Response({'error': 'Invalid reset link'}, status=status.HTTP_400_BAD_REQUEST)

    if not default_token_generator.check_token(user, token):
        return Response({'error': 'Invalid or expired reset link'}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new_password)
    user.save(update_fields=['password'])

    # Invalidate existing refresh sessions for this user.
    try:
        from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
        outstanding = OutstandingToken.objects.filter(user=user)
        for row in outstanding:
            BlacklistedToken.objects.get_or_create(token=row)
    except Exception:
        pass

    return Response({'message': 'Password reset successfully. Please log in.'})


# ==================== CATEGORIES ====================

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """Category list and detail views."""
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    lookup_field = 'slug'
    permission_classes = [AllowAny]


# ==================== PRODUCTS ====================

class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    """Product list and detail views."""
    queryset = Product.objects.filter(is_active=True)
    serializer_class = ProductListSerializer
    lookup_field = 'slug'
    permission_classes = [AllowAny]

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProductDetailSerializer
        return ProductListSerializer

    def get_queryset(self):
        queryset = Product.objects.filter(is_active=True)
        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')
        featured = self.request.query_params.get('featured')
        new_arrivals = self.request.query_params.get('new_arrivals')

        if category:
            queryset = queryset.filter(category__slug=category)
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(short_description__icontains=search)
            )
        if featured == 'true':
            queryset = queryset.filter(is_featured=True)
        if new_arrivals == 'true':
            queryset = queryset.filter(is_new_arrival=True)

        return queryset.distinct()

    @action(detail=False, methods=['get'])
    def featured(self, request):
        products = self.get_queryset().filter(is_featured=True)[:8]
        serializer = self.get_serializer(products, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def new_arrivals(self, request):
        products = self.get_queryset().filter(is_new_arrival=True)[:10]
        serializer = self.get_serializer(products, many=True)
        return Response(serializer.data)


# ==================== SHOPPING CART ====================

def get_or_create_cart(request):
    """Get or create cart for user or session."""
    if request.user.is_authenticated:
        cart, created = Cart.objects.get_or_create(user=request.user)
    else:
        session_id = request.data.get('session_id') or request.session.session_key
        if not session_id:
            request.session.create()
            session_id = request.session.session_key
        cart, created = Cart.objects.get_or_create(session_id=session_id)
    return cart


class CartViewSet(viewsets.ViewSet):
    """Shopping cart management."""
    permission_classes = [AllowAny]

    def list(self, request):
        """Get cart contents."""
        cart = get_or_create_cart(request)
        serializer = CartSerializer(cart, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def add(self, request):
        """Add item to cart."""
        cart = get_or_create_cart(request)
        serializer = CartItemCreateSerializer(data=request.data)
        if serializer.is_valid():
            product = serializer.validated_data['product']
            size = serializer.validated_data.get('size', '')
            color = serializer.validated_data.get('color', '')
            quantity = serializer.validated_data.get('quantity', 1)

            # Check if item already exists in cart
            cart_item, created = CartItem.objects.get_or_create(
                cart=cart, product=product, size=size, color=color,
                defaults={'quantity': quantity}
            )
            if not created:
                cart_item.quantity += quantity
                cart_item.save()

            cart_serializer = CartSerializer(cart, context={'request': request})
            return Response(cart_serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def update_item(self, request):
        """Update cart item quantity."""
        cart = get_or_create_cart(request)
        item_id = request.data.get('item_id')
        quantity = request.data.get('quantity', 1)

        try:
            item = CartItem.objects.get(id=item_id, cart=cart)
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)

        if quantity <= 0:
            item.delete()
        else:
            item.quantity = quantity
            item.save()

        cart_serializer = CartSerializer(cart, context={'request': request})
        return Response(cart_serializer.data)

    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        """Remove item from cart."""
        cart = get_or_create_cart(request)
        item_id = request.data.get('item_id')

        try:
            item = CartItem.objects.get(id=item_id, cart=cart)
            item.delete()
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)

        cart_serializer = CartSerializer(cart, context={'request': request})
        return Response(cart_serializer.data)

    @action(detail=False, methods=['post'])
    def clear(self, request):
        """Clear cart."""
        cart = get_or_create_cart(request)
        cart.items.all().delete()
        return Response({'message': 'Cart cleared'})


# ==================== ORDERS ====================

class OrderViewSet(viewsets.ModelViewSet):
    """Order management."""
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)

    def create(self, request):
        """Create order from cart."""
        serializer = OrderCreateSerializer(data=request.data)
        if serializer.is_valid():
            cart = get_or_create_cart(request)
            if not cart.items.exists():
                return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

            order = Order.objects.create(
                user=request.user,
                subtotal=serializer.validated_data['subtotal'],
                delivery_fee=serializer.validated_data['delivery_fee'],
                total_amount=serializer.validated_data['total_amount'],
                customer_name=serializer.validated_data['customer_name'],
                customer_phone=serializer.validated_data['customer_phone'],
                customer_email=serializer.validated_data['customer_email'],
                delivery_location=serializer.validated_data['delivery_location'],
                order_notes=serializer.validated_data.get('order_notes', ''),
                status='pending',
                payment_status='pending',
            )

            # Create order items from cart
            for cart_item in cart.items.all():
                OrderItem.objects.create(
                    order=order,
                    product=cart_item.product,
                    product_name=cart_item.product.name,
                    size=cart_item.size,
                    color=cart_item.color,
                    quantity=cart_item.quantity,
                    price=cart_item.product.price,
                )
                # Reduce stock
                cart_item.product.stock_quantity -= cart_item.quantity
                cart_item.product.save()

            # Clear cart
            cart.items.all().delete()

            return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel an order."""
        order = self.get_object()
        if order.status in ['delivered', 'cancelled', 'refunded']:
            return Response({'error': 'Cannot cancel this order'}, status=status.HTTP_400_BAD_REQUEST)
        order.status = 'cancelled'
        order.save()
        return Response({'message': 'Order cancelled'})


# ==================== ADDRESSES ====================

class AddressViewSet(viewsets.ModelViewSet):
    """Customer address management."""
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


# ==================== PAYMENTS ====================

@api_view(['POST'])
@permission_classes([AllowAny])
def initiate_payment(request):
    """Initiate M-Pesa STK Push payment."""
    order_id = request.data.get('order_id')
    phone_number = request.data.get('phone_number')

    if not order_id:
        return Response({'error': 'Order ID is required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        order = Order.objects.get(id=order_id)
    except Order.DoesNotExist:
        return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

    # Create payment record
    payment = Payment.objects.create(
        order=order,
        amount=order.total_amount,
        phone_number=phone_number,
        status='pending',
    )

    # Initiate STK Push via Daraja API
    mpesa = MpesaService()
    result = mpesa.stk_push(
        phone_number=phone_number,
        amount=float(order.total_amount),
        account_reference=order.order_number,
        transaction_desc=f'Payment for {order.order_number}'
    )

    if result.get('success'):
        # Store checkout request ID for callback matching
        checkout_request_id = result.get('checkout_request_id')
        payment.mpesa_receipt_number = checkout_request_id or ''
        payment.transaction_id = checkout_request_id or payment.transaction_id
        payment.save()
        order.mpesa_checkout_request_id = checkout_request_id or ''
        order.save()

        return Response({
            'payment_id': payment.id,
            'order_id': order.id,
            'amount': float(order.total_amount),
            'phone_number': phone_number,
            'status': 'pending',
            'checkout_request_id': checkout_request_id,
            'message': result.get('customer_message', 'STK Push sent. Check your phone.'),
        })

    # If credentials are not configured, still create a pending payment
    # so the flow works in development with manual confirmation
    return Response({
        'payment_id': payment.id,
        'order_id': order.id,
        'amount': float(order.total_amount),
        'phone_number': phone_number,
        'status': 'pending',
        'message': result.get('error', 'Payment initiated.'),
        'demo_mode': True,
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def mpesa_callback(request):
    """M-Pesa Daraja API callback endpoint."""
    callback_data = request.data
    mpesa = MpesaService()
    result = mpesa.process_callback(callback_data)
    if result.get('success'):
        return Response({'ResultCode': 0, 'ResultDesc': 'Accepted'})
    return Response({'ResultCode': 1, 'ResultDesc': 'Failed'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def payment_status(request, payment_id):
    """Check payment status."""
    try:
        payment = Payment.objects.get(id=payment_id, order__user=request.user)
    except Payment.DoesNotExist:
        return Response({'error': 'Payment not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = PaymentSerializer(payment)
    return Response(serializer.data)


# ==================== REVIEWS ====================

class ReviewViewSet(viewsets.ModelViewSet):
    """Product review management."""
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        product_id = self.request.query_params.get('product')
        if product_id:
            return Review.objects.filter(product_id=product_id, is_approved=True)
        return Review.objects.filter(is_approved=True)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


# ==================== DASHBOARD STATS (ADMIN) ====================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """Get dashboard statistics for admin."""
    if not request.user.is_staff_member and not request.user.is_staff:
        return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)

    total_sales = Order.objects.filter(payment_status='paid').aggregate(
        total=Sum('total_amount')
    )['total'] or 0

    total_orders = Order.objects.count()
    total_customers = User.objects.filter(is_customer=True).count()
    total_products = Product.objects.count()
    low_stock_products = Product.objects.filter(
        stock_quantity__lt=10, is_active=True
    ).count()

    # Recent orders
    recent_orders = Order.objects.order_by('-created_at')[:5]
    recent_orders_data = OrderSerializer(recent_orders, many=True).data

    # Best selling products
    best_sellers = OrderItem.objects.values('product_name').annotate(
        total_sold=Sum('quantity')
    ).order_by('-total_sold')[:5]

    # Sales by month (last 6 months)
    six_months_ago = timezone.now() - timedelta(days=180)
    monthly_sales = Order.objects.filter(
        payment_status='paid', created_at__gte=six_months_ago
    ).values('created_at__month').annotate(
        total=Sum('total_amount')
    ).order_by('created_at__month')

    return Response({
        'total_sales': float(total_sales),
        'total_orders': total_orders,
        'total_customers': total_customers,
        'total_products': total_products,
        'low_stock_products': low_stock_products,
        'recent_orders': recent_orders_data,
        'best_sellers': list(best_sellers),
        'monthly_sales': list(monthly_sales),
    })


# ==================== ADMIN PRODUCT MANAGEMENT ====================

class AdminProductViewSet(viewsets.ModelViewSet):
    """Admin product management with image upload support."""
    queryset = Product.objects.all()
    serializer_class = AdminProductSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not (self.request.user.is_staff_member or self.request.user.is_staff):
            return Product.objects.none()
        return Product.objects.all()

    def perform_create(self, serializer):
        serializer.save()

    def perform_update(self, serializer):
        serializer.save()

    def perform_destroy(self, instance):
        instance.delete()


class AdminCategoryViewSet(viewsets.ModelViewSet):
    """Admin category management."""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not (self.request.user.is_staff_member or self.request.user.is_staff):
            return Category.objects.none()
        return Category.objects.all()


class AdminOrderViewSet(viewsets.ModelViewSet):
    """Admin order management."""
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not (self.request.user.is_staff_member or self.request.user.is_staff):
            return Order.objects.none()
        return Order.objects.all()

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Update order status."""
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status in dict(Order.STATUS_CHOICES):
            order.status = new_status
            order.save()
            return Response({'message': 'Order status updated'})
        return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def update_payment_status(self, request, pk=None):
        """Update order payment status."""
        order = self.get_object()
        new_status = request.data.get('payment_status')
        if new_status in dict(Order.PAYMENT_STATUS_CHOICES):
            order.payment_status = new_status
            order.save()
            return Response({'message': 'Payment status updated'})
        return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)


class AdminUserViewSet(viewsets.ModelViewSet):
    """Admin user management."""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not (self.request.user.is_staff_member or self.request.user.is_staff):
            return User.objects.none()
        return User.objects.all()


# ==================== HEALTH CHECK ====================

@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """Health check endpoint."""
    return Response({'status': 'healthy', 'service': 'FSHION HUB API'})


# ==================== AI SHOPPING ASSISTANT ====================

@api_view(['POST'])
@permission_classes([AllowAny])
def ai_chat(request):
    """AI shopping assistant endpoint with secure server-side API configuration."""
    message = request.data.get('message', '')
    if not message:
        return Response({'error': 'Message is required'}, status=status.HTTP_400_BAD_REQUEST)

    api_key = settings.AI_API_KEY
    if not api_key:
        # Fallback to rule-based responses when no AI API key is configured
        return Response({'response': get_fallback_ai_response(message), 'source': 'local'})

    import requests as http_requests

    # Build context-aware system prompt with store information
    categories = list(Category.objects.filter(is_active=True).values_list('name', flat=True))
    products = list(Product.objects.filter(is_active=True).values('name', 'price', 'available_sizes')[:20])

    system_prompt = (
        "You are FSHION HUB AI, a shopping assistant for a premium fashion store in Nanyuki, Kenya. "
        f"Available categories: {', '.join(categories)}. "
        f"Sample products with prices in KES: {products}. "
        "Help customers find products, check sizes, delivery info (free over KES 5000), "
        "and payments (M-Pesa). Be friendly, concise, and helpful."
    )

    try:
        response = http_requests.post(
            f"{settings.AI_API_BASE_URL}/chat/completions",
            headers={
                'Authorization': f'Bearer {api_key}',
                'Content-Type': 'application/json',
            },
            json={
                'model': 'gpt-4o-mini',
                'messages': [
                    {'role': 'system', 'content': system_prompt},
                    {'role': 'user', 'content': message},
                ],
                'max_tokens': 200,
                'temperature': 0.7,
            },
            timeout=30,
        )
        response.raise_for_status()
        ai_message = response.json()['choices'][0]['message']['content']
        return Response({'response': ai_message, 'source': 'ai'})
    except Exception as e:
        return Response({
            'response': get_fallback_ai_response(message),
            'source': 'fallback',
        })


@api_view(['POST'])
@permission_classes([AllowAny])
def newsletter_subscribe(request):
    """Subscribe an email address to the newsletter."""
    email = request.data.get('email', '').strip().lower()
    if not email:
        return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)

    subscriber, created = NewsletterSubscriber.objects.get_or_create(email=email)
    if not created and not subscriber.is_active:
        subscriber.is_active = True
        subscriber.save()

    return Response({
        'message': 'Successfully subscribed to our newsletter!' if created else 'You are already subscribed.',
        'subscribed': True,
    })


def get_fallback_ai_response(message):
    """Rule-based fallback responses for the AI assistant."""
    q = message.lower()

    if any(word in q for word in ['cap', 'hat']):
        return 'We have premium caps including snapbacks (KES 2,500) and dad hats (KES 2,200). Browse our Caps category to see more!'
    if any(word in q for word in ['hoodie', 'sweater']):
        return 'Our hoodies range from KES 5,200 to KES 6,500. We have oversized and cropped fits in black, white, grey, and navy.'
    if any(word in q for word in ['sneaker', 'shoe', 'boot']):
        return 'Fresh kicks! Nanyuki Runner Sneakers at KES 8,500 and Leather Chelsea Boots at KES 12,000. Sizes 36-45 available.'
    if any(word in q for word in ['t-shirt', 'tshirt', 'tee']):
        return 'Classic Fit T-Shirts at KES 3,200 and Graphic Street Tees at KES 3,800. 100% organic cotton!'
    if any(word in q for word in ['trouser', 'pant', 'jogger']):
        return 'Slim Fit Chinos at KES 5,500 and Cargo Joggers at KES 4,800. Perfect for smart-casual looks.'
    if any(word in q for word in ['delivery', 'shipping']):
        return 'Free delivery on orders over KES 5,000 across Nanyuki and Laikipia County. Standard delivery is KES 500, taking 1-3 business days.'
    if any(word in q for word in ['payment', 'mpesa', 'pay']):
        return 'We accept secure M-Pesa payments via the Safaricom Daraja API. You will get an STK Push on your phone to complete payment.'
    if any(word in q for word in ['size', 'sizes']):
        return 'Clothing sizes range from S to XXL. Shoes are 36-45. Caps are one size fits most. Check each product page for exact availability.'
    if any(word in q for word in ['new', 'arrival']):
        return 'New arrivals include the Nanyuki Streetwear Snapback, Premium Oversized Hoodie, Nanyuki Runner Sneakers, and more!'
    if any(word in q for word in ['track', 'order']):
        return 'You can track your order in your account dashboard under "Order History". Log in and click the profile icon to see all your orders and their current status.'
    if any(word in q for word in ['under', 'budget', 'cheap']):
        return 'Our Classic Fit T-Shirt is KES 3,200 and Graphic Street Tee is KES 3,800 — both under KES 4,000! Browse T-Shirts to see all options.'
    return 'I can help you find products, check sizes, delivery info, and more. What are you looking for today?'

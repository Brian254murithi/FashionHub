"""
Serializers for FSHION HUB API.
"""
from rest_framework import serializers
from .models import (
    User, Category, Product, ProductImage, Cart, CartItem,
    Order, OrderItem, Payment, Address, Review
)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'first_name', 'last_name',
                  'phone', 'is_customer', 'is_staff_member', 'created_at']
        read_only_fields = ['id', 'created_at']


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'first_name', 'last_name',
                  'phone', 'password']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data['email'],
            username=validated_data.get('username', validated_data['email']),
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone=validated_data.get('phone', ''),
            password=validated_data['password'],
        )
        return user


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'is_primary', 'sort_order']


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'banner_image',
                  'icon', 'is_active', 'sort_order', 'product_count']


class ProductListSerializer(serializers.ModelSerializer):
    primary_image = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)
    discount_percentage = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    is_in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description', 'short_description', 'price', 'compare_price',
            'discount_percentage', 'primary_image', 'category_name',
            'is_featured', 'is_new_arrival', 'stock_quantity', 'sku',
            'available_sizes', 'available_colors', 'average_rating', 'review_count',
            'is_in_stock'
        ]

    def get_primary_image(self, obj):
        return obj.primary_image

    def get_discount_percentage(self, obj):
        if obj.compare_price and obj.compare_price > obj.price:
            return round(((obj.compare_price - obj.price) / obj.compare_price) * 100)
        return 0

    def get_average_rating(self, obj):
        return round(obj.average_rating, 1)

    def get_review_count(self, obj):
        return obj.review_count

    def get_is_in_stock(self, obj):
        return obj.stock_quantity > 0


class ProductDetailSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    category = CategorySerializer(read_only=True)
    primary_image = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    discount_percentage = serializers.SerializerMethodField()
    is_in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description', 'short_description', 'price',
            'compare_price', 'discount_percentage', 'primary_image', 'sku', 'stock_quantity',
            'available_sizes', 'available_colors', 'category', 'images',
            'average_rating', 'review_count', 'is_in_stock', 'is_featured',
            'is_new_arrival', 'created_at'
        ]

    def get_average_rating(self, obj):
        return obj.average_rating

    def get_review_count(self, obj):
        return obj.review_count

    def get_discount_percentage(self, obj):
        if obj.compare_price and obj.compare_price > obj.price:
            return round(((obj.compare_price - obj.price) / obj.compare_price) * 100)
        return 0

    def get_primary_image(self, obj):
        return obj.primary_image

    def get_is_in_stock(self, obj):
        return obj.is_in_stock


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ['id', 'product', 'size', 'color', 'quantity', 'total_price']

    def get_total_price(self, obj):
        return float(obj.total_price)


class CartItemCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CartItem
        fields = ['product', 'size', 'color', 'quantity']

    def validate(self, attrs):
        product = attrs['product']
        if not product.is_in_stock:
            raise serializers.ValidationError("Product is out of stock.")
        if attrs['quantity'] > product.stock_quantity:
            raise serializers.ValidationError(
                f"Only {product.stock_quantity} items available in stock."
            )
        return attrs


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    subtotal = serializers.SerializerMethodField()
    delivery_fee = serializers.SerializerMethodField()
    total = serializers.SerializerMethodField()
    item_count = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'items', 'subtotal', 'delivery_fee', 'total',
                  'item_count', 'updated_at']

    def get_subtotal(self, obj):
        return float(obj.subtotal)

    def get_delivery_fee(self, obj):
        return float(obj.delivery_fee)

    def get_total(self, obj):
        return float(obj.total)

    def get_item_count(self, obj):
        return obj.item_count


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'size', 'color',
                  'quantity', 'price', 'total_price']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'status', 'payment_status', 'customer_name',
            'customer_phone', 'customer_email', 'delivery_location',
            'order_notes', 'subtotal', 'delivery_fee', 'total_amount',
            'transaction_reference', 'mpesa_checkout_request_id',
            'created_at', 'items'
        ]


class OrderCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = [
            'customer_name', 'customer_phone', 'customer_email',
            'delivery_location', 'order_notes', 'subtotal',
            'delivery_fee', 'total_amount'
        ]


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            'id', 'order', 'amount', 'transaction_id', 'payment_method',
            'status', 'mpesa_receipt_number', 'phone_number', 'created_at'
        ]


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ['id', 'name', 'phone', 'location', 'is_default', 'created_at']


class AddressCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ['name', 'phone', 'location', 'is_default']


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'user_name', 'rating', 'comment', 'is_approved', 'created_at']


class ReviewCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['rating', 'comment']


class AdminProductSerializer(serializers.ModelSerializer):
    """Admin serializer with image upload support."""
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source='category', write_only=True
    )
    images = ProductImageSerializer(many=True, read_only=True)
    uploaded_images = serializers.ListField(
        child=serializers.ImageField(), write_only=True, required=False, default=list
    )
    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description', 'short_description', 'price',
            'compare_price', 'category', 'category_id', 'sku', 'stock_quantity',
            'available_sizes', 'available_colors', 'is_active', 'is_featured',
            'is_new_arrival', 'images', 'uploaded_images', 'primary_image', 'created_at'
        ]
        read_only_fields = ['id', 'slug', 'created_at']

    def get_primary_image(self, obj):
        return obj.primary_image

    def create(self, validated_data):
        uploaded_images = validated_data.pop('uploaded_images', [])
        product = Product.objects.create(**validated_data)
        for index, image_file in enumerate(uploaded_images):
            ProductImage.objects.create(
                product=product, image=image_file, is_primary=(index == 0), sort_order=index
            )
        return product

    def update(self, instance, validated_data):
        uploaded_images = validated_data.pop('uploaded_images', [])
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        for index, image_file in enumerate(uploaded_images):
            ProductImage.objects.create(
                product=instance,
                image=image_file,
                is_primary=(not instance.images.exists() and index == 0),
                sort_order=instance.images.count() + index,
            )
        return instance

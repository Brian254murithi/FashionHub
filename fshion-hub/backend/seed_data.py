"""
Seed data script for FSHION HUB.
Run with: python manage.py shell < seed_data.py
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'fshionhub_core.settings')
django.setup()

from django.contrib.auth import get_user_model
from fshionhub_api.models import Category, Product

User = get_user_model()

def seed():
    print("Seeding FSHION HUB data...")

    # Create admin user
    if not User.objects.filter(email='admin@fshionhub.co.ke').exists():
        admin = User.objects.create_superuser(
            email='admin@fshionhub.co.ke',
            username='admin',
            first_name='Admin',
            last_name='User',
            password='admin123',
            is_staff_member=True,
        )
        print(f"Created admin user: {admin.email}")
    else:
        print("Admin user already exists")

    # Create categories
    categories_data = [
        {
            'name': 'Caps',
            'description': 'Premium caps and headwear for every style.',
            'icon': 'Hat',
            'sort_order': 1,
        },
        {
            'name': 'Hoodies',
            'description': 'Cozy and stylish hoodies for all seasons.',
            'icon': 'Shirt',
            'sort_order': 2,
        },
        {
            'name': 'Shoes and Sneakers',
            'description': 'Fresh kicks and premium footwear.',
            'icon': 'Shoe',
            'sort_order': 3,
        },
        {
            'name': 'T-Shirts',
            'description': 'Classic and contemporary t-shirts.',
            'icon': 'TShirt',
            'sort_order': 4,
        },
        {
            'name': 'Trousers',
            'description': 'Tailored trousers and pants for every occasion.',
            'icon': 'Slacks',
            'sort_order': 5,
        },
    ]

    categories = {}
    for cat_data in categories_data:
        cat, created = Category.objects.get_or_create(
            name=cat_data['name'],
            defaults=cat_data
        )
        categories[cat_data['name']] = cat
        if created:
            print(f"Created category: {cat.name}")

    # Create products
    products_data = [
        # Caps
        {
            'name': 'Nanyuki Streetwear Snapback',
            'category': 'Caps',
            'description': 'A premium snapback cap featuring embroidered FSHION HUB logo. Perfect for casual streetwear looks.',
            'short_description': 'Premium embroidered snapback cap',
            'price': '2500.00',
            'compare_price': '3500.00',
            'sku': 'FSH-CAP-001',
            'stock_quantity': 50,
            'available_sizes': 'One Size',
            'available_colors': 'black,white,navy,red',
            'is_featured': True,
            'is_new_arrival': True,
            'discount_percentage': 29,
        },
        {
            'name': 'Laikipia Dad Hat',
            'category': 'Caps',
            'description': 'Vintage-style dad hat with curved brim and comfortable fit. Available in earth tones.',
            'short_description': 'Vintage dad hat',
            'price': '2200.00',
            'compare_price': None,
            'sku': 'FSH-CAP-002',
            'stock_quantity': 30,
            'available_sizes': 'One Size',
            'available_colors': 'beige,black,navy',
            'is_featured': False,
            'is_new_arrival': False,
        },
        # Hoodies
        {
            'name': 'Premium Oversized Hoodie',
            'category': 'Hoodies',
            'description': 'Heavyweight cotton blend hoodie with kangaroo pocket and ribbed cuffs. Premium streetwear essential.',
            'short_description': 'Heavyweight oversized hoodie',
            'price': '6500.00',
            'compare_price': '8500.00',
            'sku': 'FSH-HOOD-001',
            'stock_quantity': 40,
            'available_sizes': 'S,M,L,XL,XXL',
            'available_colors': 'black,white,grey,navy',
            'is_featured': True,
            'is_new_arrival': True,
            'discount_percentage': 24,
        },
        {
            'name': 'Cropped Hoodie',
            'category': 'Hoodies',
            'description': 'Fashion-forward cropped hoodie with soft fleece interior. Perfect for layering.',
            'short_description': 'Fashion cropped hoodie',
            'price': '5200.00',
            'compare_price': None,
            'sku': 'FSH-HOOD-002',
            'stock_quantity': 35,
            'available_sizes': 'S,M,L,XL',
            'available_colors': 'black,pink,white',
            'is_featured': False,
            'is_new_arrival': False,
        },
        # Shoes and Sneakers
        {
            'name': 'Nanyuki Runner Sneakers',
            'category': 'Shoes and Sneakers',
            'description': 'Lightweight running sneakers with breathable mesh upper and cushioned sole. Ideal for daily wear.',
            'short_description': 'Lightweight running sneakers',
            'price': '8500.00',
            'compare_price': '11000.00',
            'sku': 'FSH-SHOE-001',
            'stock_quantity': 25,
            'available_sizes': '36,37,38,39,40,41,42,43,44',
            'available_colors': 'white,black,navy,red',
            'is_featured': True,
            'is_new_arrival': True,
            'discount_percentage': 23,
        },
        {
            'name': 'Leather Chelsea Boots',
            'category': 'Shoes and Sneakers',
            'description': 'Premium leather Chelsea boots with elastic side panels. Sophisticated footwear for any occasion.',
            'short_description': 'Premium leather Chelsea boots',
            'price': '12000.00',
            'compare_price': None,
            'sku': 'FSH-SHOE-002',
            'stock_quantity': 20,
            'available_sizes': '38,39,40,41,42,43,44',
            'available_colors': 'black,brown',
            'is_featured': False,
            'is_new_arrival': False,
        },
        # T-Shirts
        {
            'name': 'Classic Fit T-Shirt',
            'category': 'T-Shirts',
            'description': '100% organic cotton t-shirt with classic fit. Soft, breathable, and durable.',
            'short_description': 'Organic cotton classic tee',
            'price': '3200.00',
            'compare_price': '4200.00',
            'sku': 'FSH-TEE-001',
            'stock_quantity': 60,
            'available_sizes': 'S,M,L,XL,XXL',
            'available_colors': 'white,black,navy,red,green',
            'is_featured': True,
            'is_new_arrival': True,
            'discount_percentage': 24,
        },
        {
            'name': 'Graphic Street Tee',
            'category': 'T-Shirts',
            'description': 'Bold graphic print t-shirt made from premium cotton. Statement piece for streetwear lovers.',
            'short_description': 'Graphic print street tee',
            'price': '3800.00',
            'compare_price': None,
            'sku': 'FSH-TEE-002',
            'stock_quantity': 45,
            'available_sizes': 'S,M,L,XL',
            'available_colors': 'black,white,red',
            'is_featured': False,
            'is_new_arrival': False,
        },
        # Trousers
        {
            'name': 'Slim Fit Chino Trousers',
            'category': 'Trousers',
            'description': 'Tailored chino trousers with slim fit. Perfect for smart-casual looks.',
            'short_description': 'Slim fit chino trousers',
            'price': '5500.00',
            'compare_price': '7200.00',
            'sku': 'FSH-TRO-001',
            'stock_quantity': 30,
            'available_sizes': '30,32,34,36,38,40',
            'available_colors': 'black,navy,beige,grey',
            'is_featured': True,
            'is_new_arrival': True,
            'discount_percentage': 24,
        },
        {
            'name': 'Cargo Joggers',
            'category': 'Trousers',
            'description': 'Comfortable cargo joggers with multiple pockets and elastic cuffs. Street style essential.',
            'short_description': 'Cargo joggers',
            'price': '4800.00',
            'compare_price': None,
            'sku': 'FSH-TRO-002',
            'stock_quantity': 40,
            'available_sizes': 'S,M,L,XL,XXL',
            'available_colors': 'black,olive,navy',
            'is_featured': False,
            'is_new_arrival': False,
        },
    ]

    for prod_data in products_data:
        cat = categories[prod_data.pop('category')]
        compare_price = prod_data.pop('compare_price', None)
        product, created = Product.objects.get_or_create(
            sku=prod_data['sku'],
            defaults={**prod_data, 'category': cat, 'compare_price': compare_price}
        )
        if created:
            print(f"Created product: {product.name}")

    # Create a test customer
    if not User.objects.filter(email='customer@example.com').exists():
        customer = User.objects.create_user(
            email='customer@example.com',
            username='customer',
            first_name='Jane',
            last_name='Doe',
            password='customer123',
            phone='+254700000000',
        )
        print(f"Created customer: {customer.email}")

    print("\nSeeding complete!")
    print("Admin credentials: admin@fshionhub.co.ke / admin123")
    print("Customer credentials: customer@example.com / customer123")

if __name__ == '__main__':
    seed()

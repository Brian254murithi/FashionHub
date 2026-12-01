"""Attach the downloaded product photos to each seeded product (run via manage.py shell)."""
from fshionhub_api.models import Product, ProductImage

IMAGES = {
    'nanyuki-streetwear-snapback': 'nanyuki-streetwear-snapback.jpg',
    'laikipia-dad-hat': 'laikipia-dad-hat.jpg',
    'premium-oversized-hoodie': 'premium-oversized-hoodie.jpg',
    'cropped-hoodie': 'cropped-hoodie.jpg',
    'nanyuki-runner-sneakers': 'nanyuki-runner-sneakers.jpg',
    'leather-chelsea-boots': 'leather-chelsea-boots.jpg',
    'classic-fit-t-shirt': 'classic-fit-t-shirt.jpg',
    'graphic-street-tee': 'graphic-street-tee.jpg',
    'slim-fit-chino-trousers': 'slim-fit-chino-trousers.jpg',
    'cargo-joggers': 'cargo-joggers.jpg',
}

for slug, filename in IMAGES.items():
    product = Product.objects.get(slug=slug)
    ProductImage.objects.filter(product=product).delete()
    image = ProductImage.objects.create(
        product=product,
        image=f'products/{filename}',
        alt_text=product.name,
        is_primary=True,
        sort_order=0,
    )
    print(f'{product.name}: {image.image.url}')

print(f'Total product images: {ProductImage.objects.count()}')

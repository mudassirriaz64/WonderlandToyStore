"""
Seed script to generate a batch of random products across existing collections.
Usage:
    python seed_random_products.py            # creates 100 products
    python seed_random_products.py 50         # creates 50 products
Ensure collections are seeded first.
"""
from datetime import datetime
import random
import sys
from app import app
from database import db
from models import Product, Collection

# Curated toy image URLs (stable links from Unsplash)
TOY_IMAGE_URLS = [
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1601758062955-4fd43643d3a9?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1484820540004-14229fe36ca4?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1502156473421-51f9b2866a5e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1585158534904-94d3d1caa18e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1582719478280-8f9c6cf7f23a?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1610878180933-123728745d22?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1455884981818-54cb785db6fc?auto=format&fit=crop&w=800&q=80",
]

ADJECTIVES = [
    "Brilliant",
    "Cosmic",
    "Speedy",
    "Mighty",
    "Lucky",
    "Clever",
    "Magic",
    "Jungle",
    "Galaxy",
    "Turbo",
    "Pixel",
    "Rocket",
    "Rainbow",
    "Spark",
    "Sunny",
    "Frost",
    "Solar",
    "Neon",
    "Quantum",
    "Lunar",
]

NOUNS = [
    "Robot",
    "Dinosaur",
    "Racer",
    "Explorer",
    "Builder",
    "Pilot",
    "Puzzle",
    "Dragon",
    "Unicorn",
    "Spaceship",
    "Castle",
    "Blaster",
    "Tracker",
    "Art Kit",
    "Lab Set",
    "Skater",
    "Glider",
    "Submarine",
    "Craft Box",
    "Train Set",
]

BRANDS = [
    "WonderWorks",
    "PlayForge",
    "NovaToys",
    "BrightMinds",
    "Kinetic Kids",
    "DreamLab",
    "Starlight",
    "MotionCore",
]

AGE_RANGES = [
    "3-5 years",
    "4-7 years",
    "6-9 years",
    "8-12 years",
    "10-14 years",
    "12+ years",
]

def choose_toy_images():
    """Pick a primary toy image and two alternates from curated list."""
    primary = random.choice(TOY_IMAGE_URLS)
    pool = [url for url in TOY_IMAGE_URLS if url != primary]
    if len(pool) >= 2:
        additional = random.sample(pool, 2)
    elif pool:
        additional = pool * 2
    else:
        additional = [primary, primary]
    return primary, additional[:2]

def build_unique_name(existing_names: set) -> str:
    for _ in range(5):
        name = f"{random.choice(ADJECTIVES)} {random.choice(NOUNS)} {random.randint(100, 999)}"
        if name not in existing_names:
            return name
    # Fallback with extra entropy
    return f"{random.choice(ADJECTIVES)} {random.choice(NOUNS)} {random.randint(1000, 9999)}"

def seed_random_products(target_count: int = 100):
    with app.app_context():
        collections = Collection.query.all()
        if not collections:
            print("⚠ No collections found. Seed collections first.")
            return

        existing_names = set(name for (name,) in db.session.query(Product.name).all())
        created = 0
        attempts = 0
        max_attempts = target_count * 6  # limit runaway loops

        while created < target_count and attempts < max_attempts:
            attempts += 1
            name = build_unique_name(existing_names)
            if name in existing_names or Product.query.filter_by(name=name).first():
                continue

            collection = random.choice(collections)
            price = round(random.uniform(400.0, 8000.0), 2)
            stock = random.randint(0, 80)
            primary_image, additional_images = choose_toy_images()

            product = Product(
                name=name,
                description=(
                    "A crowd-pleasing toy designed for fun, creativity, and hours of play. "
                    "Includes everything needed to start playing right away."
                ),
                price=price,
                collection_id=collection.id,
                age_range=random.choice(AGE_RANGES),
                stock_quantity=stock,
                image_url=primary_image,
                additional_images=additional_images,
                brand=random.choice(BRANDS),
                rating=round(random.uniform(3.8, 5.0), 1),
                is_featured=random.choice([True, False]),
                created_at=datetime.utcnow(),
            )

            db.session.add(product)
            existing_names.add(name)
            created += 1

        if created:
            db.session.commit()
        print(f"✅ Created {created} new products across {len(collections)} collections.")


if __name__ == "__main__":
    count = 100
    if len(sys.argv) > 1:
        try:
            count = max(1, int(sys.argv[1]))
        except ValueError:
            pass
    seed_random_products(count)

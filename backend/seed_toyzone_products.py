"""
Seed products by pulling Shopify JSON feeds from toyzone.pk collections.

Usage:
    python seed_toyzone_products.py            # default 150 products
    python seed_toyzone_products.py 80         # custom count
    python seed_toyzone_products.py 20 --reset # purge existing products then add 20

Notes:
- Requires requests and beautifulsoup4 (pip install requests beautifulsoup4).
- Uses Shopify JSON endpoints (more reliable than scraping HTML pages).
- Maps scraped items onto existing collections; falls back to a random collection if no match.
- Skips products whose names already exist in the database.
"""
from __future__ import annotations

import json
import random
import sys
from dataclasses import dataclass
from typing import List, Optional, Tuple

import requests
from bs4 import BeautifulSoup

from app import app
from database import db
from models import Collection, Product, OrderItem, CartItem, WishlistItem, Review

BASE_URL = "https://www.toyzone.pk"

# Each tuple: (collection handle, target collection name in our DB)
SOURCE_COLLECTIONS: List[Tuple[str, str]] = [
    ("new-arrival", "Electronic And Educational Toys"),
    ("best-sellers", "Games, Puzzles And Books"),
    ("die-cast-scale-model-cars", "Cars, Trains And Planes"),
    ("toys-for-boys", "Action Toys And Figures"),
    ("toys-for-girls", "Fashion And Dolls"),
    ("baby-toys", "Baby And Baby Accessories"),
    ("education-learning", "Electronic And Educational Toys"),
    ("arts-creativity", "Arts & Crafts Learning Toys"),
    ("hobby", "Outdoor And Sports"),
    ("toys-under-rs-5000", "Lego And Bricks"),
]

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
}

@dataclass
class ScrapedProduct:
    name: str
    description: str
    price: float
    image_url: str
    additional_images: List[str]
    collection_name: str


def fetch_collection_products(handle: str, page: int = 1, limit: int = 250) -> List[dict]:
    url = f"{BASE_URL}/collections/{handle}/products.json?limit={limit}&page={page}"
    try:
        resp = requests.get(url, headers=HEADERS, timeout=15)
        if resp.status_code == 200:
            data = resp.json()
            products = data.get("products", [])
            return products if isinstance(products, list) else []
    except Exception:
        return []
    return []


def strip_html(html: str) -> str:
    if not html:
        return ""
    soup = BeautifulSoup(html, "html.parser")
    return soup.get_text(" ", strip=True)


def product_from_json(item: dict, collection_name: str) -> Optional[ScrapedProduct]:
    title = item.get("title")
    if not title:
        return None

    variants = item.get("variants") or []
    price = None
    if variants:
        price_str = variants[0].get("price")
        try:
            price = float(str(price_str).replace(",", "")) if price_str is not None else None
        except ValueError:
            price = None
    if price is None:
        return None

    description = strip_html(item.get("body_html") or "") or "Great toy from ToyZone.pk"

    images = item.get("images") or []
    main_img = ""
    additional: List[str] = []
    if images:
        main_img = (images[0].get("src") or "").split("?", 1)[0]
        additional = [img.get("src", "").split("?", 1)[0] for img in images[1:3] if img.get("src")]

    return ScrapedProduct(
        name=title.strip(),
        description=description.strip(),
        price=round(price, 2),
        image_url=main_img,
        additional_images=additional,
        collection_name=collection_name,
    )


def pick_collection(target_name: str, available: List[Collection]) -> Collection:
    lookup = {c.name.lower(): c for c in available}
    return lookup.get(target_name.lower()) or random.choice(available)


def reset_products():
    """Delete existing products and related dependent records."""
    with app.app_context():
        print("Deleting existing products and related items …")
        db.session.query(OrderItem).delete()
        db.session.query(CartItem).delete()
        db.session.query(WishlistItem).delete()
        db.session.query(Review).delete()
        deleted = db.session.query(Product).delete()
        db.session.commit()
        print(f"Deleted {deleted} products")


def seed_toyzone_products(target_count: int = 150):
    with app.app_context():
        collections = Collection.query.all()
        if not collections:
            print("⚠ No collections in DB. Seed collections first.")
            return

        existing_names = set(name for (name,) in db.session.query(Product.name).all())

        candidates: List[ScrapedProduct] = []

        for handle, col_name in SOURCE_COLLECTIONS:
            for page in range(1, 6):  # up to 5 pages per collection
                products_json = fetch_collection_products(handle, page=page)
                if not products_json:
                    break
                for item in products_json:
                    sp = product_from_json(item, col_name)
                    if sp:
                        candidates.append(sp)
                if len(candidates) >= target_count * 2:
                    break
            if len(candidates) >= target_count * 2:
                break

        print(f"Found {len(candidates)} parsed products from toyzone feeds")

        created = 0
        for sp in candidates:
            if created >= target_count:
                break
            if sp.name in existing_names:
                continue
            collection = pick_collection(sp.collection_name, collections)
            stock = random.randint(5, 60)
            rating = round(random.uniform(4.0, 5.0), 1)

            product = Product(
                name=sp.name,
                description=sp.description,
                price=sp.price,
                collection_id=collection.id,
                age_range=random.choice([
                    "3-5 years", "4-7 years", "6-9 years", "8-12 years", "10-14 years"
                ]),
                stock_quantity=stock,
                image_url=sp.image_url,
                additional_images=sp.additional_images,
                brand="ToyZone",
                rating=rating,
                is_featured=random.choice([True, False]),
            )
            db.session.add(product)
            existing_names.add(sp.name)
            created += 1

        if created:
            db.session.commit()
        print(f"✅ Created {created} products from toyzone.pk")


if __name__ == "__main__":
    count = 150
    reset_flag = False

    for arg in sys.argv[1:]:
        if arg in ("--reset", "-r"):
            reset_flag = True
        else:
            try:
                count = max(1, int(arg))
            except ValueError:
                pass

    if reset_flag:
        reset_products()

    seed_toyzone_products(count)

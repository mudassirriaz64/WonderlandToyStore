"""
Script to migrate products from category to collection_id
"""
from app import app
from database import db
from models import Product, Collection

def migrate_products():
    with app.app_context():
        # Get all collections
        collections = {col.name: col for col in Collection.query.all()}
        
        print(f"Found {len(collections)} collections:")
        for name, col in collections.items():
            print(f"  - {name} (ID: {col.id})")
        
        # Get all products
        products = Product.query.all()
        print(f"\nFound {len(products)} products to migrate...")
        
        if not products:
            print("❌ No products found. Run seed_data.py first!")
            return
        
        # Mapping of category names to collection names
        category_to_collection = {
            'Action Figures': 'Action Toys And Figures',
            'Barbie & Dolls': 'Fashion And Dolls',
            'Building Blocks': 'Lego And Bricks',
            'Educational Toys': 'Electronic And Educational Toys',
            'Vehicles & RC': 'Cars, Trains And Planes',
            'Outdoor Play': 'Outdoor And Sports',
            'Board Games': 'Games, Puzzles And Books',
            'Stuffed Animals': 'Stuff Toys',
            'Arts & Crafts': 'Arts & Crafts Learning Toys',
            'Baby Toys': 'Baby And Baby Accessories'
        }
        
        updated = 0
        not_mapped = []
        
        for product in products:
            category = product.category
            
            if category in category_to_collection:
                collection_name = category_to_collection[category]
                if collection_name in collections:
                    product.collection_id = collections[collection_name].id
                    updated += 1
                    print(f"  ✓ {product.name}: {category} -> {collection_name}")
                else:
                    print(f"  ⚠ Collection '{collection_name}' not found for product: {product.name}")
                    not_mapped.append((product.name, category))
            else:
                print(f"  ⚠ No mapping for category '{category}' on product: {product.name}")
                not_mapped.append((product.name, category))
        
        db.session.commit()
        
        print(f"\n✅ Successfully updated {updated} products!")
        
        if not_mapped:
            print(f"\n⚠ {len(not_mapped)} products without collection mapping:")
            for name, cat in not_mapped:
                print(f"  - {name} (category: {cat})")
        
        # Print summary
        print("\n📊 Collection Summary:")
        for col in Collection.query.all():
            count = Product.query.filter_by(collection_id=col.id).count()
            print(f"  {col.name}: {count} products")

if __name__ == "__main__":
    migrate_products()

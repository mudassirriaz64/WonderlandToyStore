"""
Script to reassign products to existing collections
"""
from app import app
from database import db
from models import Product, Collection

def fix_collections():
    with app.app_context():
        # Get all collections
        collections = {col.name: col for col in Collection.query.all()}
        
        if not collections:
            print("❌ No collections found. Run seed_collections.py first!")
            return
        
        print(f"Found {len(collections)} collections:")
        for name in collections.keys():
            print(f"  - {name}")
        
        # Mapping of old collection names to new ones
        collection_mapping = {
            'Action Figures': 'Action Toys And Figures',
            'Barbie & Dolls': 'Fashion And Dolls',
            'Building Blocks': 'Lego And Bricks',
            'Educational Toys': 'Electronic And Educational Toys',
            'Vehicles & RC': 'Cars, Trains And Planes',
            'Outdoor Play': 'Outdoor And Sports',
            'Board Games': 'Games, Puzzles And Books'
        }
        
        # Update all products
        products = Product.query.all()
        print(f"\nUpdating {len(products)} products...")
        
        updated_count = 0
        for product in products:
            old_category = product.category
            if old_category in collection_mapping:
                new_collection_name = collection_mapping[old_category]
                if new_collection_name in collections:
                    product.collection_id = collections[new_collection_name].id
                    updated_count += 1
                    print(f"  ✓ {product.name} -> {new_collection_name}")
        
        db.session.commit()
        print(f"\n✅ Updated {updated_count} products!")
        
        # Print summary
        print("\nCollection Summary:")
        for col in Collection.query.all():
            count = Product.query.filter_by(collection_id=col.id).count()
            print(f"  {col.name}: {count} products")

if __name__ == "__main__":
    fix_collections()

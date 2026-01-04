"""
Script to seed sample collections for the toy store
"""
from app import app
from database import db
from models import Collection

def seed_collections():
    with app.app_context():
        # Check if collections already exist
        if Collection.query.first():
            print("⚠ Collections already exist. Skipping seed.")
            return
        
        collections = [
            Collection(
                name="Action Toys And Figures",
                description="Superheroes, warriors, and action-packed toys"
            ),
            Collection(
                name="Cars, Trains And Planes",
                description="RC vehicles, race tracks, and transportation toys"
            ),
            Collection(
                name="Fashion And Dolls",
                description="Baby dolls, fashion dolls, and accessories"
            ),
            Collection(
                name="Electronic And Educational Toys",
                description="STEM toys, robot toys, and learning games"
            ),
            Collection(
                name="Lego And Bricks",
                description="Building blocks, construction sets, and brick toys"
            ),
            Collection(
                name="Arts & Crafts Learning Toys",
                description="Drawing, painting, craft kits, and creative supplies"
            ),
            Collection(
                name="Games, Puzzles And Books",
                description="Board games, puzzles, and children's books"
            ),
            Collection(
                name="Stuff Toys",
                description="Plush toys, stuffed animals, and soft companions"
            ),
            Collection(
                name="Outdoor And Sports",
                description="Sports equipment, playground toys, and outdoor activities"
            ),
            Collection(
                name="Baby And Baby Accessories",
                description="Toys and accessories for babies and toddlers"
            )
        ]
        
        for collection in collections:
            db.session.add(collection)
        
        db.session.commit()
        print(f"✓ Added {len(collections)} collections to database")
        
        print("\n✅ Collections seeded successfully!")
        print("\nCollections added:")
        for col in collections:
            print(f"  - {col.name}")

if __name__ == "__main__":
    seed_collections()

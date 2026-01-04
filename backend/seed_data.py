from app import app, db
from models import User, Product, Collection, Order, OrderItem
from datetime import datetime, timedelta
import random

def seed_data():
    with app.app_context():
        # Create Collections
        collections_data = [
            {'name': 'Action Figures', 'description': 'Superheroes, villains, and more'},
            {'name': 'Barbie & Dolls', 'description': 'Fashion dolls and accessories'},
            {'name': 'Building Blocks', 'description': 'LEGO and other construction sets'},
            {'name': 'Educational Toys', 'description': 'Learning and development toys'},
            {'name': 'Vehicles & RC', 'description': 'Cars, trucks, planes and remote control'},
            {'name': 'Outdoor Play', 'description': 'Sports and outdoor fun'},
            {'name': 'Board Games', 'description': 'Fun for the whole family'}
        ]

        collections = {}
        for data in collections_data:
            col = Collection.query.filter_by(name=data['name']).first()
            if not col:
                col = Collection(name=data['name'], description=data['description'])
                db.session.add(col)
                print(f"Created collection: {col.name}")
            collections[data['name']] = col
        db.session.commit()

        # Update collections dictionary with IDs
        for name, col in collections.items():
            collections[name] = Collection.query.filter_by(name=name).first()

        # Create Products
        products_data = [
            {
                'name': 'Super Hero Action Figure',
                'description': '12-inch articulated action figure with accessories.',
                'price': 1200.00,
                'collection': 'Action Figures',
                'image': 'https://m.media-amazon.com/images/I/71wF7x+5VIL._AC_SX679_.jpg',
                'stock': 50
            },
            {
                'name': 'Fashion Doll Playset',
                'description': 'Includes doll, wardrobe, and 3 outfits.',
                'price': 2500.00,
                'collection': 'Barbie & Dolls',
                'image': 'https://m.media-amazon.com/images/I/71P2I+kLwJL._AC_SX679_.jpg',
                'stock': 30
            },
            {
                'name': 'Spaceship Building Kit',
                'description': '500-piece building set for space enthusiasts.',
                'price': 3500.00,
                'collection': 'Building Blocks',
                'image': 'https://m.media-amazon.com/images/I/81xXj1jVv5L._AC_SX679_.jpg',
                'stock': 20
            },
            {
                'name': 'Interactive Learning Tablet',
                'description': 'Teaches letters, numbers, and music.',
                'price': 1800.00,
                'collection': 'Educational Toys',
                'image': 'https://m.media-amazon.com/images/I/71t-f2C5c+L._AC_SX679_.jpg',
                'stock': 40
            },
            {
                'name': 'RC Off-Road Truck',
                'description': 'High-speed remote control truck with rechargeable battery.',
                'price': 4500.00,
                'collection': 'Vehicles & RC',
                'image': 'https://m.media-amazon.com/images/I/71K+Q+o+EwL._AC_SX679_.jpg',
                'stock': 15
            },
            {
                'name': 'Garden Swing Set',
                'description': 'Durable swing set for backyard fun.',
                'price': 8000.00,
                'collection': 'Outdoor Play',
                'image': 'https://m.media-amazon.com/images/I/81+m+j+5EwL._AC_SX679_.jpg',
                'stock': 5
            },
            {
                'name': 'Strategy Board Game',
                'description': 'Classic strategy game for 2-4 players.',
                'price': 1500.00,
                'collection': 'Board Games',
                'image': 'https://m.media-amazon.com/images/I/91tO0NlmJCL._AC_SX679_.jpg',
                'stock': 25
            },
             {
                'name': 'Baby Doll with Stroller',
                'description': 'Cute baby doll with foldable stroller.',
                'price': 2200.00,
                'collection': 'Barbie & Dolls',
                'image': 'https://m.media-amazon.com/images/I/71+K+j+5EwL._AC_SX679_.jpg',
                'stock': 35
            },
            {
                'name': 'City Police Station Block Set',
                'description': 'Build your own police station with vehicles.',
                'price': 4200.00,
                'collection': 'Building Blocks',
                'image': 'https://m.media-amazon.com/images/I/81+K+j+5EwL._AC_SX679_.jpg',
                'stock': 18
            },
            {
                'name': 'Remote Control Helicopter',
                'description': 'Indoor flying helicopter with gyro stabilizer.',
                'price': 2800.00,
                'collection': 'Vehicles & RC',
                'image': 'https://m.media-amazon.com/images/I/71+K+j+5EwL._AC_SX679_.jpg',
                'stock': 22
            }
        ]

        for data in products_data:
            prod = Product.query.filter_by(name=data['name']).first()
            if not prod:
                collection = collections.get(data['collection'])
                collection_id = collection.id if collection else None
                
                prod = Product(
                    name=data['name'],
                    description=data['description'],
                    price=data['price'],
                    collection_id=collection_id,
                    stock_quantity=data['stock'],
                    image_url=data['image'],
                    category=data['collection'], # Fallback
                    brand='ToyBrand',
                    is_featured=random.choice([True, False])
                )
                db.session.add(prod)
                print(f"Created product: {prod.name}")
        db.session.commit()

        # Create some sample orders if users exist
        user = User.query.filter_by(username='customer').first()
        if user:
            products = Product.query.all()
            if products:
                # Create 5 random orders over last 10 days
                for i in range(5):
                    date = datetime.utcnow() - timedelta(days=random.randint(0, 10))
                    
                    # Random items
                    order_items = []
                    total = 0
                    num_items = random.randint(1, 3)
                    selected_products = random.sample(products, num_items)
                    
                    for prod in selected_products:
                        qty = random.randint(1, 2)
                        price = prod.price
                        item_total = price * qty
                        total += item_total
                        order_items.append({'product': prod, 'qty': qty, 'price': price})
                    
                    order = Order(
                        user_id=user.id,
                        total_amount=total,
                        status=random.choice(['pending', 'processing', 'shipped', 'delivered']),
                        shipping_address='123 Sample St, Toy City',
                        payment_method='cod',
                        created_at=date
                    )
                    db.session.add(order)
                    db.session.flush()
                    
                    for item in order_items:
                        oi = OrderItem(
                            order_id=order.id,
                            product_id=item['product'].id,
                            quantity=item['qty'],
                            price=item['price']
                        )
                        db.session.add(oi)
                    
                    print(f"Created order #{order.id} for {user.username}")
                db.session.commit()

if __name__ == '__main__':
    seed_data()

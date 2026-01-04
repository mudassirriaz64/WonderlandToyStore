from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv
import os
from sqlalchemy import inspect, text

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-secret-key')
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'jwt-secret-key')

# Database configuration - SQLite (simple, no server required)
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'toystore.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize extensions
from database import db
db.init_app(app)
jwt = JWTManager(app)
CORS(app)


def ensure_schema():
    """Ensure backward-compatible schema tweaks without a full migration."""
    with app.app_context():
        inspector = inspect(db.engine)
        if inspector.has_table('users'):
            user_columns = {col['name'] for col in inspector.get_columns('users')}
            if 'avatar_url' not in user_columns:
                db.session.execute(text("ALTER TABLE users ADD COLUMN avatar_url TEXT"))
                db.session.commit()

        # Create wishlist_items table if missing (SQLite-safe)
        if not inspector.has_table('wishlist_items'):
            db.session.execute(text(
                """
                CREATE TABLE IF NOT EXISTS wishlist_items (
                    id INTEGER PRIMARY KEY,
                    user_id INTEGER NOT NULL,
                    product_id INTEGER NOT NULL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    CONSTRAINT uq_wishlist_user_product UNIQUE (user_id, product_id),
                    FOREIGN KEY(user_id) REFERENCES users(id),
                    FOREIGN KEY(product_id) REFERENCES products(id)
                )
                """
            ))
            db.session.commit()

        # Create reviews table if missing
        if not inspector.has_table('reviews'):
            db.session.execute(text(
                """
                CREATE TABLE IF NOT EXISTS reviews (
                    id INTEGER PRIMARY KEY,
                    user_id INTEGER NOT NULL,
                    product_id INTEGER NOT NULL,
                    order_id INTEGER,
                    rating INTEGER NOT NULL,
                    comment TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY(user_id) REFERENCES users(id),
                    FOREIGN KEY(product_id) REFERENCES products(id),
                    FOREIGN KEY(order_id) REFERENCES orders(id)
                )
                """
            ))
            db.session.execute(text(
                """
                CREATE UNIQUE INDEX IF NOT EXISTS uq_review_user_product 
                ON reviews(user_id, product_id)
                """
            ))
            db.session.commit()

        # Add discount and coupon fields to orders table if missing
        if inspector.has_table('orders'):
            order_columns = {col['name'] for col in inspector.get_columns('orders')}
            if 'discount_amount' not in order_columns:
                db.session.execute(text("ALTER TABLE orders ADD COLUMN discount_amount FLOAT DEFAULT 0.0"))
            if 'coupon_id' not in order_columns:
                # SQLite doesn't support adding foreign keys via ALTER TABLE
                # We'll just add the column, the relationship is handled in SQLAlchemy
                db.session.execute(text("ALTER TABLE orders ADD COLUMN coupon_id INTEGER"))
            db.session.commit()

        # Create coupons table if missing
        if not inspector.has_table('coupons'):
            db.session.execute(text(
                """
                CREATE TABLE IF NOT EXISTS coupons (
                    id INTEGER PRIMARY KEY,
                    code VARCHAR(50) UNIQUE NOT NULL,
                    description TEXT,
                    discount_type VARCHAR(20) NOT NULL,
                    discount_value FLOAT NOT NULL,
                    min_purchase_amount FLOAT DEFAULT 0.0,
                    max_discount_amount FLOAT,
                    usage_limit INTEGER,
                    used_count INTEGER DEFAULT 0,
                    user_limit INTEGER DEFAULT 1,
                    valid_from DATETIME NOT NULL,
                    valid_until DATETIME NOT NULL,
                    is_active BOOLEAN DEFAULT 1,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
                """
            ))
            db.session.commit()

        # Create sales table if missing
        if not inspector.has_table('sales'):
            db.session.execute(text(
                """
                CREATE TABLE IF NOT EXISTS sales (
                    id INTEGER PRIMARY KEY,
                    name VARCHAR(100) NOT NULL,
                    description TEXT,
                    discount_type VARCHAR(20) NOT NULL,
                    discount_value FLOAT NOT NULL,
                    product_ids TEXT,
                    collection_ids TEXT,
                    min_purchase_amount FLOAT DEFAULT 0.0,
                    valid_from DATETIME NOT NULL,
                    valid_until DATETIME NOT NULL,
                    is_active BOOLEAN DEFAULT 1,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
                """
            ))
            db.session.commit()

        # Create notifications table if missing
        if not inspector.has_table('notifications'):
            db.session.execute(text(
                """
                CREATE TABLE IF NOT EXISTS notifications (
                    id INTEGER PRIMARY KEY,
                    user_id INTEGER,
                    order_id INTEGER,
                    type VARCHAR(50) NOT NULL,
                    title VARCHAR(200) NOT NULL,
                    message TEXT NOT NULL,
                    is_read BOOLEAN DEFAULT 0,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY(user_id) REFERENCES users(id),
                    FOREIGN KEY(order_id) REFERENCES orders(id)
                )
                """
            ))
            db.session.commit()

        # Add payment fields to orders table if missing
        if inspector.has_table('orders'):
            order_columns = {col['name'] for col in inspector.get_columns('orders')}
            if 'payment_status' not in order_columns:
                db.session.execute(text("ALTER TABLE orders ADD COLUMN payment_status VARCHAR(50) DEFAULT 'pending'"))
            if 'payment_intent_id' not in order_columns:
                db.session.execute(text("ALTER TABLE orders ADD COLUMN payment_intent_id VARCHAR(200)"))


ensure_schema()

# Import routes
from routes.public.products import public_products_bp
from routes.public.users import public_users_bp
from routes.public.cart import public_cart_bp
from routes.public.orders import public_orders_bp
from routes.public.collections import public_collections_bp
from routes.public.wishlist import public_wishlist_bp
from routes.public.reviews import public_reviews_bp
from routes.public.payments import public_payments_bp
from routes.admin.products import admin_products_bp
from routes.admin.orders import admin_orders_bp
from routes.admin.users import admin_users_bp
from routes.admin.analytics import admin_analytics_bp
from routes.admin.collections import admin_collections_bp
from routes.admin.coupons import admin_coupons_bp
from routes.admin.sales import admin_sales_bp
from routes.admin.notifications import admin_notifications_bp
from routes.admin.profile import admin_profile_bp
from routes.public.coupons import public_coupons_bp

# Register public blueprints
app.register_blueprint(public_products_bp)
app.register_blueprint(public_users_bp)
app.register_blueprint(public_cart_bp)
app.register_blueprint(public_orders_bp)
app.register_blueprint(public_collections_bp)
app.register_blueprint(public_wishlist_bp)
app.register_blueprint(public_reviews_bp)
app.register_blueprint(public_payments_bp)

# Register admin blueprints
app.register_blueprint(admin_products_bp)
app.register_blueprint(admin_orders_bp)
app.register_blueprint(admin_users_bp)
app.register_blueprint(admin_analytics_bp)
app.register_blueprint(admin_collections_bp)
app.register_blueprint(admin_coupons_bp)
app.register_blueprint(admin_sales_bp)
app.register_blueprint(admin_notifications_bp)
app.register_blueprint(admin_profile_bp)
app.register_blueprint(public_coupons_bp)

@app.route('/')
def index():
    return {'message': 'Welcome to Toy Store API', 'status': 'running'}

@app.route('/health')
def health():
    return {'status': 'healthy'}

if __name__ == '__main__':
    with app.app_context():
        # This will create tables if they don't exist
        db.create_all()
    
    port = int(os.getenv('PORT', 5000))
    host = os.getenv('HOST', '0.0.0.0')
    app.run(host=host, port=port, debug=True)
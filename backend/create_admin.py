"""
Script to create an admin user and clear dummy products
"""
from app import app
from database import db
from models import User, Product

def setup_admin():
    with app.app_context():
        # Delete all existing products
        Product.query.delete()
        db.session.commit()
        print("✓ Deleted all dummy products")
        
        # Check if admin already exists
        admin = User.query.filter_by(username='admin').first()
        
        if admin:
            print("⚠ Admin user already exists")
            print(f"   Username: admin")
            print(f"   Email: {admin.email}")
        else:
            # Create admin user
            admin = User(
                username='admin',
                email='admin@toystore.com',
                first_name='Admin',
                last_name='User',
                phone='+1 (555) 999-9999',
                address='Admin Office',
                is_admin=True
            )
            admin.set_password('admin123')
            db.session.add(admin)
            db.session.commit()
            
            print("✓ Created admin user")
            print(f"   Username: admin")
            print(f"   Password: admin123")
            print(f"   Email: admin@toystore.com")
        
        print("\n✅ Setup complete!")
        print("\nYou can now:")
        print("1. Start the backend: python app.py")
        print("2. Start the frontend: npm run dev")
        print("3. Login as admin with: admin / admin123")
        print("4. Access admin panel at: http://localhost:5173/admin")

if __name__ == "__main__":
    setup_admin()

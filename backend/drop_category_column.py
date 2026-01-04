"""
Drop category column from products table
"""
from app import app, db
from sqlalchemy import text

def drop_category_column():
    with app.app_context():
        try:
            db.session.execute(text('ALTER TABLE products DROP COLUMN category'))
            db.session.commit()
            print('✅ Category column dropped successfully!')
        except Exception as e:
            print(f'❌ Error: {e}')
            db.session.rollback()

if __name__ == "__main__":
    drop_category_column()

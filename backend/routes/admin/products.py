from flask import Blueprint, jsonify, request
from middleware.admin_auth import admin_required
from models import Product, Collection, db
from sqlalchemy.orm import joinedload

admin_products_bp = Blueprint('admin_products', __name__)

@admin_products_bp.route('/api/admin/products', methods=['GET'])
@admin_required
def get_all_products_admin():
    """Get all products (admin view) with optional filtering"""
    collection_id = request.args.get('collection_id', type=int)
    availability = request.args.get('availability')

    query = Product.query.options(joinedload(Product.collection_rel))

    if collection_id:
        query = query.filter(Product.collection_id == collection_id)

    if availability:
        query = query.filter(Product.availability == availability)

    products = query.order_by(Product.created_at.desc()).all()

    return jsonify([{
        **product.to_dict(),
        'collection': product.collection_rel.to_dict() if product.collection_rel else None
    } for product in products]), 200

@admin_products_bp.route('/api/admin/products', methods=['POST'])
@admin_required
def create_product_admin():
    data = request.get_json()

    required_fields = ['name', 'price', 'description', 'collection_id']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400

    try:
        new_product = Product(
            name=data['name'],
            price=data['price'],
            description=data['description'],
            collection_id=data['collection_id'],
            availability=data.get('availability', 'In Stock'),
            image_url=data.get('image_url'),
            image_gallery=data.get('image_gallery') or []
        )
        db.session.add(new_product)
        db.session.commit()
        return jsonify(new_product.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_products_bp.route('/api/admin/products/<int:product_id>', methods=['GET'])
@admin_required
def get_product_admin(product_id):
    """Get a single product by ID"""
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404

    return jsonify({
        **product.to_dict(),
        'collection': product.collection_rel.to_dict() if product.collection_rel else None
    }), 200

@admin_products_bp.route('/api/admin/products/<int:product_id>', methods=['PUT'])
@admin_required
def update_product_admin(product_id):
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404

    data = request.get_json()

    try:
        if 'collection_id' in data:
            # Validate collection exists
            collection = Collection.query.get(data['collection_id'])
            if not collection:
                return jsonify({'error': 'Collection not found'}), 404
            product.collection_id = data['collection_id']

        product.name = data.get('name', product.name)
        product.price = data.get('price', product.price)
        product.description = data.get('description', product.description)
        product.stock_quantity = data.get('stock_quantity', product.stock_quantity)
        product.image_url = data.get('image_url', product.image_url)
        product.additional_images = data.get('additional_images', product.additional_images)
        product.brand = data.get('brand', product.brand)
        product.age_range = data.get('age_range', product.age_range)
        product.is_featured = data.get('is_featured', product.is_featured)

        db.session.commit()
        return jsonify(product.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_products_bp.route('/api/admin/products/<int:product_id>', methods=['DELETE'])
@admin_required
def delete_product_admin(product_id):
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404

    try:
        db.session.delete(product)
        db.session.commit()
        return jsonify({'message': 'Product deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

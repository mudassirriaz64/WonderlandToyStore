from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Sale, db
from datetime import datetime
import json
from middleware.admin_auth import admin_required

admin_sales_bp = Blueprint('admin_sales', __name__, url_prefix='/api/admin/sales')

@admin_sales_bp.route('/', methods=['GET'])
@admin_required
def get_all_sales():
    """Get all sales"""
    sales = Sale.query.order_by(Sale.created_at.desc()).all()
    return jsonify([sale.to_dict() for sale in sales]), 200

@admin_sales_bp.route('/<int:sale_id>', methods=['GET'])
@admin_required
def get_sale(sale_id):
    """Get a single sale by ID"""
    sale = Sale.query.get_or_404(sale_id)
    return jsonify(sale.to_dict()), 200

@admin_sales_bp.route('/', methods=['POST'])
@admin_required
def create_sale():
    """Create a new sale"""
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['name', 'discount_type', 'discount_value', 'valid_from', 'valid_until']
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'{field} is required'}), 400
    
    # Validate discount type
    if data['discount_type'] not in ['percentage', 'fixed']:
        return jsonify({'error': 'discount_type must be "percentage" or "fixed"'}), 400
    
    # Validate discount value
    if data['discount_type'] == 'percentage' and (data['discount_value'] < 0 or data['discount_value'] > 100):
        return jsonify({'error': 'Percentage discount must be between 0 and 100'}), 400
    if data['discount_type'] == 'fixed' and data['discount_value'] < 0:
        return jsonify({'error': 'Fixed discount must be positive'}), 400
    
    # Parse dates
    try:
        valid_from = datetime.fromisoformat(data['valid_from'].replace('Z', '+00:00'))
        valid_until = datetime.fromisoformat(data['valid_until'].replace('Z', '+00:00'))
    except:
        return jsonify({'error': 'Invalid date format. Use ISO format'}), 400
    
    if valid_until <= valid_from:
        return jsonify({'error': 'valid_until must be after valid_from'}), 400
    
    # Parse product_ids and collection_ids
    product_ids = data.get('product_ids', [])
    collection_ids = data.get('collection_ids', [])
    
    sale = Sale(
        name=data['name'],
        description=data.get('description', ''),
        discount_type=data['discount_type'],
        discount_value=data['discount_value'],
        product_ids=json.dumps(product_ids) if product_ids else None,
        collection_ids=json.dumps(collection_ids) if collection_ids else None,
        min_purchase_amount=data.get('min_purchase_amount', 0.0),
        valid_from=valid_from,
        valid_until=valid_until,
        is_active=data.get('is_active', True)
    )
    
    db.session.add(sale)
    db.session.commit()
    
    return jsonify(sale.to_dict()), 201

@admin_sales_bp.route('/<int:sale_id>', methods=['PUT'])
@admin_required
def update_sale(sale_id):
    """Update an existing sale"""
    sale = Sale.query.get_or_404(sale_id)
    data = request.get_json()
    
    # Update fields if provided
    if 'name' in data:
        sale.name = data['name']
    
    if 'description' in data:
        sale.description = data['description']
    
    if 'discount_type' in data:
        if data['discount_type'] not in ['percentage', 'fixed']:
            return jsonify({'error': 'discount_type must be "percentage" or "fixed"'}), 400
        sale.discount_type = data['discount_type']
    
    if 'discount_value' in data:
        if sale.discount_type == 'percentage' and (data['discount_value'] < 0 or data['discount_value'] > 100):
            return jsonify({'error': 'Percentage discount must be between 0 and 100'}), 400
        if sale.discount_type == 'fixed' and data['discount_value'] < 0:
            return jsonify({'error': 'Fixed discount must be positive'}), 400
        sale.discount_value = data['discount_value']
    
    if 'product_ids' in data:
        sale.product_ids = json.dumps(data['product_ids']) if data['product_ids'] else None
    
    if 'collection_ids' in data:
        sale.collection_ids = json.dumps(data['collection_ids']) if data['collection_ids'] else None
    
    if 'min_purchase_amount' in data:
        sale.min_purchase_amount = data['min_purchase_amount']
    
    if 'valid_from' in data:
        try:
            sale.valid_from = datetime.fromisoformat(data['valid_from'].replace('Z', '+00:00'))
        except:
            return jsonify({'error': 'Invalid date format for valid_from'}), 400
    
    if 'valid_until' in data:
        try:
            sale.valid_until = datetime.fromisoformat(data['valid_until'].replace('Z', '+00:00'))
        except:
            return jsonify({'error': 'Invalid date format for valid_until'}), 400
    
    if 'is_active' in data:
        sale.is_active = data['is_active']
    
    sale.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify(sale.to_dict()), 200

@admin_sales_bp.route('/<int:sale_id>', methods=['DELETE'])
@admin_required
def delete_sale(sale_id):
    """Delete a sale"""
    sale = Sale.query.get_or_404(sale_id)
    db.session.delete(sale)
    db.session.commit()
    
    return jsonify({'message': 'Sale deleted successfully'}), 200


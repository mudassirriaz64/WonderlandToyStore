from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Coupon, db, User
from database import db
from datetime import datetime
from middleware.admin_auth import admin_required

admin_coupons_bp = Blueprint('admin_coupons', __name__, url_prefix='/api/admin/coupons')

@admin_coupons_bp.route('/', methods=['GET'])
@admin_required
def get_all_coupons():
    """Get all coupons"""
    coupons = Coupon.query.order_by(Coupon.created_at.desc()).all()
    return jsonify([coupon.to_dict() for coupon in coupons]), 200

@admin_coupons_bp.route('/<int:coupon_id>', methods=['GET'])
@admin_required
def get_coupon(coupon_id):
    """Get a single coupon by ID"""
    coupon = Coupon.query.get_or_404(coupon_id)
    return jsonify(coupon.to_dict()), 200

@admin_coupons_bp.route('/', methods=['POST'])
@admin_required
def create_coupon():
    """Create a new coupon"""
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['code', 'discount_type', 'discount_value', 'valid_from', 'valid_until']
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'{field} is required'}), 400
    
    # Check if code already exists
    existing = Coupon.query.filter_by(code=data['code'].upper()).first()
    if existing:
        return jsonify({'error': 'Coupon code already exists'}), 400
    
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
    
    # Handle empty strings for numeric fields - convert to None or 0
    min_purchase = data.get('min_purchase_amount', 0.0)
    if min_purchase == '' or min_purchase is None:
        min_purchase = 0.0
    else:
        min_purchase = float(min_purchase)
    
    max_discount = data.get('max_discount_amount')
    if max_discount == '' or max_discount is None:
        max_discount = None
    else:
        max_discount = float(max_discount)
    
    usage_limit_val = data.get('usage_limit')
    if usage_limit_val == '' or usage_limit_val is None:
        usage_limit_val = None
    else:
        usage_limit_val = int(usage_limit_val)
    
    user_limit_val = data.get('user_limit', 1)
    if user_limit_val == '' or user_limit_val is None:
        user_limit_val = 1
    else:
        user_limit_val = int(user_limit_val)
    
    coupon = Coupon(
        code=data['code'].upper(),
        description=data.get('description', ''),
        discount_type=data['discount_type'],
        discount_value=float(data['discount_value']),
        min_purchase_amount=min_purchase,
        max_discount_amount=max_discount,
        usage_limit=usage_limit_val,
        user_limit=user_limit_val,
        valid_from=valid_from,
        valid_until=valid_until,
        is_active=data.get('is_active', True)
    )
    
    db.session.add(coupon)
    db.session.commit()
    
    return jsonify(coupon.to_dict()), 201

@admin_coupons_bp.route('/<int:coupon_id>', methods=['PUT'])
@admin_required
def update_coupon(coupon_id):
    """Update an existing coupon"""
    coupon = Coupon.query.get_or_404(coupon_id)
    data = request.get_json()
    
    # Update fields if provided
    if 'code' in data:
        # Check if new code conflicts with existing coupon
        existing = Coupon.query.filter_by(code=data['code'].upper()).first()
        if existing and existing.id != coupon_id:
            return jsonify({'error': 'Coupon code already exists'}), 400
        coupon.code = data['code'].upper()
    
    if 'description' in data:
        coupon.description = data['description']
    
    if 'discount_type' in data:
        if data['discount_type'] not in ['percentage', 'fixed']:
            return jsonify({'error': 'discount_type must be "percentage" or "fixed"'}), 400
        coupon.discount_type = data['discount_type']
    
    if 'discount_value' in data:
        if coupon.discount_type == 'percentage' and (data['discount_value'] < 0 or data['discount_value'] > 100):
            return jsonify({'error': 'Percentage discount must be between 0 and 100'}), 400
        if coupon.discount_type == 'fixed' and data['discount_value'] < 0:
            return jsonify({'error': 'Fixed discount must be positive'}), 400
        coupon.discount_value = data['discount_value']
    
    if 'min_purchase_amount' in data:
        min_purchase = data['min_purchase_amount']
        if min_purchase == '' or min_purchase is None:
            coupon.min_purchase_amount = 0.0
        else:
            coupon.min_purchase_amount = float(min_purchase)
    
    if 'max_discount_amount' in data:
        max_discount = data['max_discount_amount']
        if max_discount == '' or max_discount is None:
            coupon.max_discount_amount = None
        else:
            coupon.max_discount_amount = float(max_discount)
    
    if 'usage_limit' in data:
        usage_limit_val = data['usage_limit']
        if usage_limit_val == '' or usage_limit_val is None:
            coupon.usage_limit = None
        else:
            coupon.usage_limit = int(usage_limit_val)
    
    if 'user_limit' in data:
        user_limit_val = data['user_limit']
        if user_limit_val == '' or user_limit_val is None:
            coupon.user_limit = 1
        else:
            coupon.user_limit = int(user_limit_val)
    
    if 'valid_from' in data:
        try:
            coupon.valid_from = datetime.fromisoformat(data['valid_from'].replace('Z', '+00:00'))
        except:
            return jsonify({'error': 'Invalid date format for valid_from'}), 400
    
    if 'valid_until' in data:
        try:
            coupon.valid_until = datetime.fromisoformat(data['valid_until'].replace('Z', '+00:00'))
        except:
            return jsonify({'error': 'Invalid date format for valid_until'}), 400
    
    if 'is_active' in data:
        coupon.is_active = data['is_active']
    
    coupon.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify(coupon.to_dict()), 200

@admin_coupons_bp.route('/<int:coupon_id>', methods=['DELETE'])
@admin_required
def delete_coupon(coupon_id):
    """Delete a coupon"""
    coupon = Coupon.query.get_or_404(coupon_id)
    db.session.delete(coupon)
    db.session.commit()
    
    return jsonify({'message': 'Coupon deleted successfully'}), 200


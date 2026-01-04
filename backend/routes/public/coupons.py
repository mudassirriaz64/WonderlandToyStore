from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Coupon, Order, db

public_coupons_bp = Blueprint('public_coupons', __name__, url_prefix='/api/coupons')

@public_coupons_bp.route('/validate/<code>', methods=['POST'])
@jwt_required()
def validate_coupon(code):
    """Validate a coupon code and return discount information"""
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    order_amount = data.get('order_amount', 0)
    
    coupon = Coupon.query.filter_by(code=code.upper()).first()
    
    if not coupon:
        return jsonify({'error': 'Invalid coupon code'}), 404
    
    # Check if coupon is valid
    is_valid, message = coupon.is_valid(user_id=user_id, order_amount=order_amount)
    
    if not is_valid:
        return jsonify({'error': message}), 400
    
    # Check user usage limit
    user_orders_with_coupon = Order.query.filter_by(user_id=user_id, coupon_id=coupon.id).count()
    if user_orders_with_coupon >= coupon.user_limit:
        return jsonify({'error': f'You have already used this coupon {coupon.user_limit} time(s)'}), 400
    
    # Calculate discount
    discount_amount = coupon.calculate_discount(order_amount)
    
    return jsonify({
        'valid': True,
        'coupon': coupon.to_dict(),
        'discount_amount': discount_amount,
        'message': 'Coupon is valid'
    }), 200


from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import CartItem, Product, Sale
from database import db
from datetime import datetime

public_cart_bp = Blueprint('public_cart', __name__, url_prefix='/api/cart')

def get_applicable_sale(product):
    """Get applicable sale for a product"""
    now = datetime.utcnow()
    active_sales = Sale.query.filter(
        Sale.is_active == True,
        Sale.valid_from <= now,
        Sale.valid_until >= now
    ).all()
    
    for sale in active_sales:
        if sale.applies_to_product(product.id, product.collection_id):
            return sale
    return None

def apply_sale_to_product(product_dict, sale):
    """Apply sale discount to product dict"""
    if not sale:
        return product_dict
    
    original_price = product_dict['price']
    discount_amount = sale.calculate_discount(original_price)
    sale_price = original_price - discount_amount
    
    product_dict['original_price'] = original_price
    product_dict['sale_price'] = round(sale_price, 2)
    product_dict['discount_amount'] = round(discount_amount, 2)
    product_dict['sale'] = {
        'id': sale.id,
        'name': sale.name,
        'discount_type': sale.discount_type,
        'discount_value': sale.discount_value
    }
    # Update price to sale price for cart calculations
    product_dict['price'] = sale_price
    
    return product_dict

@public_cart_bp.route('/', methods=['GET'])
@jwt_required()
def get_cart():
    """Get user's cart items with sale prices applied"""
    user_id = get_jwt_identity()
    cart_items = CartItem.query.filter_by(user_id=user_id).all()
    
    result = []
    for item in cart_items:
        item_dict = item.to_dict()
        if item.product:
            # Apply sale if available
            sale = get_applicable_sale(item.product)
            if sale:
                # Get product dict and apply sale
                product_dict = item.product.to_dict()
                item_dict['product'] = apply_sale_to_product(product_dict, sale)
        result.append(item_dict)
    
    return jsonify(result)

@public_cart_bp.route('/add', methods=['POST'])
@jwt_required()
def add_to_cart():
    """Add item to cart"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    product_id = data['product_id']
    quantity = data.get('quantity', 1)
    
    Product.query.get_or_404(product_id)
    
    cart_item = CartItem.query.filter_by(
        user_id=user_id,
        product_id=product_id
    ).first()
    
    if cart_item:
        cart_item.quantity += quantity
    else:
        cart_item = CartItem(
            user_id=user_id,
            product_id=product_id,
            quantity=quantity
        )
        db.session.add(cart_item)
    
    db.session.commit()
    return jsonify(cart_item.to_dict()), 201

@public_cart_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_cart_item(id):
    """Update cart item quantity"""
    user_id = get_jwt_identity()
    cart_item = CartItem.query.filter_by(id=id, user_id=user_id).first_or_404()
    
    data = request.get_json()
    cart_item.quantity = data['quantity']
    
    db.session.commit()
    return jsonify(cart_item.to_dict())

@public_cart_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def remove_from_cart(id):
    """Remove item from cart"""
    user_id = get_jwt_identity()
    cart_item = CartItem.query.filter_by(id=id, user_id=user_id).first_or_404()
    
    db.session.delete(cart_item)
    db.session.commit()
    return '', 204

@public_cart_bp.route('/clear', methods=['DELETE'])
@jwt_required()
def clear_cart():
    """Clear all items from cart"""
    user_id = get_jwt_identity()
    CartItem.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return '', 204

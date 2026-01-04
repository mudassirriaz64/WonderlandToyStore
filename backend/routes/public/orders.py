from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Order, OrderItem, CartItem, Product, Coupon, Notification, User
from database import db
from datetime import datetime

public_orders_bp = Blueprint('public_orders', __name__, url_prefix='/api/orders')

@public_orders_bp.route('/', methods=['GET'])
@jwt_required()
def get_orders():
    """Get user's orders"""
    user_id = get_jwt_identity()
    orders = Order.query.filter_by(user_id=int(user_id)).order_by(Order.created_at.desc()).all()
    return jsonify([order.to_dict() for order in orders])

@public_orders_bp.route('/my-orders', methods=['GET'])
@jwt_required()
def get_my_orders():
    """Alias for get_orders"""
    return get_orders()

@public_orders_bp.route('/<int:id>', methods=['GET'])
@jwt_required()
def get_order(id):
    """Get a specific order"""
    user_id = get_jwt_identity()
    order = Order.query.filter_by(id=id, user_id=user_id).first_or_404()
    return jsonify(order.to_dict())

@public_orders_bp.route('/create', methods=['POST'])
@jwt_required()
def create_order():
    """Create a new order from cart"""
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    shipping_address = (data.get('shipping_address') or '').strip()
    payment_method = data.get('payment_method', 'cash_on_delivery')

    if not shipping_address:
        return jsonify({'error': 'Shipping address is required'}), 400

    cart_items = (
        CartItem.query
        .filter_by(user_id=user_id)
        .join(Product)
        .all()
    )

    if not cart_items:
        return jsonify({'error': 'Cart is empty'}), 400

    # Helper function to get applicable sale for a product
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
    
    # Verify inventory before creating the order and calculate subtotal with sale prices
    insufficient_items = []
    subtotal = 0

    for item in cart_items:
        if item.product.stock_quantity < item.quantity:
            insufficient_items.append({
                'product_id': item.product_id,
                'name': item.product.name,
                'available': item.product.stock_quantity,
                'requested': item.quantity
            })
        
        # Get sale price if available
        product_price = item.product.price
        sale = get_applicable_sale(item.product)
        if sale:
            discount_amount = sale.calculate_discount(product_price)
            product_price = product_price - discount_amount
        
        subtotal += product_price * item.quantity

    if insufficient_items:
        return jsonify({
            'error': 'Some items are out of stock',
            'items': insufficient_items
        }), 400

    # Remove tax calculation
    total_before_discount = round(subtotal, 2)
    
    # Handle coupon if provided
    coupon_id = data.get('coupon_id')
    discount_amount = 0.0
    coupon = None
    
    if coupon_id:
        coupon = Coupon.query.get(coupon_id)
        if coupon:
            # Validate coupon
            is_valid, message = coupon.is_valid(user_id=user_id, order_amount=total_before_discount)
            if is_valid:
                # Check user usage limit
                user_orders_with_coupon = Order.query.filter_by(user_id=user_id, coupon_id=coupon.id).count()
                if user_orders_with_coupon < coupon.user_limit:
                    discount_amount = coupon.calculate_discount(total_before_discount)
                    # Increment coupon usage count
                    coupon.used_count += 1
                else:
                    coupon = None  # Don't apply if user limit exceeded
            else:
                coupon = None  # Don't apply if invalid
    
    total_amount = round(max(0, total_before_discount - discount_amount), 2)

    order = Order(
        user_id=user_id,
        total_amount=total_amount,
        discount_amount=discount_amount,
        coupon_id=coupon.id if coupon else None,
        shipping_address=shipping_address,
        payment_method=payment_method,
        payment_status='pending'
    )
    
    db.session.add(order)
    db.session.flush()  # Ensure order ID available for items

    for cart_item in cart_items:
        # Get sale price if available
        product_price = cart_item.product.price
        sale = get_applicable_sale(cart_item.product)
        if sale:
            discount_amount = sale.calculate_discount(product_price)
            product_price = product_price - discount_amount
        
        order_item = OrderItem(
            order_id=order.id,
            product_id=cart_item.product_id,
            quantity=cart_item.quantity,
            price=round(product_price, 2)  # Use sale price if available
        )
        db.session.add(order_item)

        # Decrement stock
        cart_item.product.stock_quantity -= cart_item.quantity

    # Clear cart after creating the order
    CartItem.query.filter_by(user_id=user_id).delete()

    # Create notification for all admins about new order
    admin_users = User.query.filter_by(is_admin=True).all()
    for admin in admin_users:
        notification = Notification(
            user_id=admin.id,
            order_id=order.id,
            type='new_order',
            title='New Order Received',
            message=f'New order #{order.id} has been placed. Total: Rs. {order.total_amount:.2f}',
            is_read=False
        )
        db.session.add(notification)
    
    # Also create a general notification (for admins without specific user_id)
    general_notification = Notification(
        user_id=None,
        order_id=order.id,
        type='new_order',
        title='New Order Received',
        message=f'New order #{order.id} has been placed. Total: Rs. {order.total_amount:.2f}',
        is_read=False
    )
    db.session.add(general_notification)

    db.session.commit()
    return jsonify(order.to_dict()), 201

@public_orders_bp.route('/<int:id>/status', methods=['PUT'])
@jwt_required()
def update_order_status(id):
    """Update order status (admin-only in UI)"""
    order = Order.query.get_or_404(id)
    data = request.get_json()
    
    order.status = data['status']
    order.updated_at = datetime.utcnow()
    
    db.session.commit()
    return jsonify(order.to_dict())

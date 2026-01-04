from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Review, Product, Order, OrderItem
from database import db
from sqlalchemy import func

public_reviews_bp = Blueprint('public_reviews', __name__, url_prefix='/api/reviews')


@public_reviews_bp.route('/', methods=['GET'])
def get_reviews():
    """Get reviews for a product"""
    product_id = request.args.get('product_id')
    if not product_id:
        return jsonify({'error': 'product_id is required'}), 400
    
    reviews = Review.query.filter_by(product_id=product_id).order_by(Review.created_at.desc()).all()
    return jsonify([review.to_dict() for review in reviews]), 200


@public_reviews_bp.route('/product/<int:product_id>', methods=['GET'])
def get_product_reviews(product_id):
    """Get all reviews for a specific product"""
    reviews = Review.query.filter_by(product_id=product_id).order_by(Review.created_at.desc()).all()
    
    # Calculate average rating
    avg_rating = db.session.query(func.avg(Review.rating)).filter_by(product_id=product_id).scalar() or 0
    
    return jsonify({
        'reviews': [review.to_dict() for review in reviews],
        'average_rating': round(float(avg_rating), 2),
        'total_reviews': len(reviews)
    }), 200


@public_reviews_bp.route('/', methods=['POST'])
@jwt_required()
def create_review():
    """Create a new review"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    product_id = data.get('product_id')
    rating = data.get('rating')
    comment = data.get('comment', '')
    order_id = data.get('order_id')
    
    if not product_id or not rating:
        return jsonify({'error': 'product_id and rating are required'}), 400
    
    if not isinstance(rating, int) or rating < 1 or rating > 5:
        return jsonify({'error': 'rating must be between 1 and 5'}), 400
    
    # Verify product exists
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    
    # Check if user already reviewed this product (allows editing existing reviews)
    existing_review = Review.query.filter_by(user_id=user_id, product_id=product_id).first()
    
    # If creating a new review (not updating existing), verify user has purchased the product
    if not existing_review:
        # Verify user has purchased this product in a delivered order
        # Check if user has any delivered order containing this product
        delivered_orders = Order.query.filter_by(user_id=user_id, status='delivered').all()
        has_purchased = False
        matching_order_id = None
        
        for order in delivered_orders:
            order_item = OrderItem.query.filter_by(order_id=order.id, product_id=product_id).first()
            if order_item:
                has_purchased = True
                matching_order_id = order.id
                break
        
        if not has_purchased:
            return jsonify({'error': 'You can only review products you have purchased and received'}), 403
        
        # If order_id not provided, use the first matching delivered order
        if not order_id:
            order_id = matching_order_id
        
        # Validate the order_id if provided
        if order_id:
            order = Order.query.get(order_id)
            if not order or order.user_id != user_id:
                return jsonify({'error': 'Invalid order'}), 400
            
            # Check if product is in the order
            order_item = OrderItem.query.filter_by(order_id=order_id, product_id=product_id).first()
            if not order_item:
                return jsonify({'error': 'Product not found in this order'}), 400
            
            # Check if order is delivered
            if order.status != 'delivered':
                return jsonify({'error': 'You can only review products from delivered orders'}), 400
    
    # Update existing review (if it exists)
    if existing_review:
        # Update existing review
        existing_review.rating = rating
        existing_review.comment = comment
        if order_id:
            existing_review.order_id = order_id
        from datetime import datetime
        existing_review.updated_at = datetime.utcnow()
        db.session.commit()
        
        # Update product rating
        update_product_rating(product_id)
        
        return jsonify(existing_review.to_dict()), 200
    
    # Create new review
    review = Review(
        user_id=user_id,
        product_id=product_id,
        order_id=order_id,
        rating=rating,
        comment=comment
    )
    db.session.add(review)
    db.session.commit()
    
    # Update product rating
    update_product_rating(product_id)
    
    return jsonify(review.to_dict()), 201


@public_reviews_bp.route('/<int:review_id>', methods=['PUT'])
@jwt_required()
def update_review(review_id):
    """Update a review"""
    user_id = get_jwt_identity()
    review = Review.query.get(review_id)
    
    if not review:
        return jsonify({'error': 'Review not found'}), 404
    
    if review.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    data = request.get_json()
    rating = data.get('rating')
    comment = data.get('comment')
    
    if rating is not None:
        if not isinstance(rating, int) or rating < 1 or rating > 5:
            return jsonify({'error': 'rating must be between 1 and 5'}), 400
        review.rating = rating
    
    if comment is not None:
        review.comment = comment
    
    from datetime import datetime
    review.updated_at = datetime.utcnow()
    db.session.commit()
    
    # Update product rating
    update_product_rating(review.product_id)
    
    return jsonify(review.to_dict()), 200


@public_reviews_bp.route('/<int:review_id>', methods=['DELETE'])
@jwt_required()
def delete_review(review_id):
    """Delete a review"""
    user_id = get_jwt_identity()
    review = Review.query.get(review_id)
    
    if not review:
        return jsonify({'error': 'Review not found'}), 404
    
    if review.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    product_id = review.product_id
    db.session.delete(review)
    db.session.commit()
    
    # Update product rating
    update_product_rating(product_id)
    
    return '', 204


@public_reviews_bp.route('/my-reviews', methods=['GET'])
@jwt_required()
def get_my_reviews():
    """Get current user's reviews"""
    user_id = get_jwt_identity()
    reviews = Review.query.filter_by(user_id=user_id).order_by(Review.created_at.desc()).all()
    return jsonify([review.to_dict() for review in reviews]), 200


def update_product_rating(product_id):
    """Update product's average rating"""
    avg_rating = db.session.query(func.avg(Review.rating)).filter_by(product_id=product_id).scalar() or 0
    product = Product.query.get(product_id)
    if product:
        product.rating = round(float(avg_rating), 2)
        db.session.commit()


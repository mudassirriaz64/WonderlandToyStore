from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import WishlistItem, Product
from database import db

public_wishlist_bp = Blueprint('public_wishlist', __name__, url_prefix='/api/wishlist')


@public_wishlist_bp.route('/', methods=['GET'])
@jwt_required()
def list_wishlist():
    user_id = get_jwt_identity()
    items = (
        WishlistItem.query
        .filter_by(user_id=user_id)
        .join(Product)
        .all()
    )
    return jsonify([item.to_dict() for item in items])


@public_wishlist_bp.route('/add', methods=['POST'])
@jwt_required()
def add_to_wishlist():
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    product_id = data.get('product_id')

    if not product_id:
        return jsonify({'error': 'product_id is required'}), 400

    Product.query.get_or_404(product_id)

    existing = WishlistItem.query.filter_by(user_id=user_id, product_id=product_id).first()
    if existing:
        return jsonify(existing.to_dict()), 200

    item = WishlistItem(user_id=user_id, product_id=product_id)
    db.session.add(item)
    db.session.commit()
    return jsonify(item.to_dict()), 201


@public_wishlist_bp.route('/<int:item_id>', methods=['DELETE'])
@jwt_required()
def remove_wishlist_item(item_id):
    user_id = get_jwt_identity()
    item = WishlistItem.query.filter_by(id=item_id, user_id=user_id).first_or_404()
    db.session.delete(item)
    db.session.commit()
    return '', 204


@public_wishlist_bp.route('/product/<int:product_id>', methods=['DELETE'])
@jwt_required()
def remove_by_product(product_id):
    user_id = get_jwt_identity()
    item = WishlistItem.query.filter_by(user_id=user_id, product_id=product_id).first()
    if item:
        db.session.delete(item)
        db.session.commit()
    return '', 204


@public_wishlist_bp.route('/clear', methods=['DELETE'])
@jwt_required()
def clear_wishlist():
    user_id = get_jwt_identity()
    WishlistItem.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return '', 204

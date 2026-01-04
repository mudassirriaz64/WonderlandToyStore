from flask import Blueprint, request, jsonify
from models import Product, Sale
from database import db
from sqlalchemy import or_
from datetime import datetime
import json

public_products_bp = Blueprint('public_products', __name__, url_prefix='/api/products')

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
    product_dict['price'] = sale_price  # Update price to sale price
    
    return product_dict

@public_products_bp.route('/', methods=['GET'])
def get_products():
    """Public: get all products with optional filtering"""
    category = request.args.get('category')
    age_range = request.args.get('age_range')
    search = request.args.get('search')
    collection_id = request.args.get('collection_id')
    
    query = Product.query
    
    if collection_id:
        query = query.filter_by(collection_id=collection_id)
    if category:
        query = query.filter_by(category=category)
    if age_range:
        query = query.filter_by(age_range=age_range)
    if search:
        # Search in name, description, and brand (case-insensitive)
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Product.name.ilike(search_term),
                Product.description.ilike(search_term),
                Product.brand.ilike(search_term)
            )
        )
    
    products = query.all()
    result = []
    for product in products:
        product_dict = product.to_dict()
        sale = get_applicable_sale(product)
        if sale:
            product_dict = apply_sale_to_product(product_dict, sale)
        result.append(product_dict)
    
    return jsonify(result)

@public_products_bp.route('/<int:id>', methods=['GET'])
def get_product(id):
    """Public: get a single product by ID"""
    product = Product.query.get_or_404(id)
    product_dict = product.to_dict()
    sale = get_applicable_sale(product)
    if sale:
        product_dict = apply_sale_to_product(product_dict, sale)
    return jsonify(product_dict)

@public_products_bp.route('/featured', methods=['GET'])
def get_featured_products():
    """Public: get featured products"""
    products = Product.query.filter_by(is_featured=True).all()
    result = []
    for product in products:
        product_dict = product.to_dict()
        sale = get_applicable_sale(product)
        if sale:
            product_dict = apply_sale_to_product(product_dict, sale)
        result.append(product_dict)
    return jsonify(result)

from flask import Blueprint, request, jsonify
from middleware.admin_auth import admin_required
from models import Collection, db

admin_collections_bp = Blueprint('admin_collections', __name__, url_prefix='/api/admin/collections')

@admin_collections_bp.route('', methods=['GET'])
@admin_required
def get_collections():
    """Get all collections"""
    collections = Collection.query.order_by(Collection.name).all()
    return jsonify([col.to_dict() for col in collections]), 200

@admin_collections_bp.route('', methods=['POST'])
@admin_required
def create_collection():
    """Create a new collection"""
    data = request.get_json()
    
    if not data.get('name'):
        return jsonify({'error': 'Collection name is required'}), 400
    
    # Check if collection already exists
    existing = Collection.query.filter_by(name=data['name']).first()
    if existing:
        return jsonify({'error': 'Collection already exists'}), 400
    
    collection = Collection(
        name=data['name'],
        description=data.get('description', '')
    )
    
    db.session.add(collection)
    db.session.commit()
    
    return jsonify({
        'message': 'Collection created successfully',
        'collection': collection.to_dict()
    }), 201

@admin_collections_bp.route('/<int:collection_id>', methods=['PUT'])
@admin_required
def update_collection(collection_id):
    """Update a collection"""
    collection = Collection.query.get(collection_id)
    if not collection:
        return jsonify({'error': 'Collection not found'}), 404
    
    data = request.get_json()
    
    if 'name' in data:
        # Check if new name conflicts with existing collection
        existing = Collection.query.filter(
            Collection.name == data['name'],
            Collection.id != collection_id
        ).first()
        if existing:
            return jsonify({'error': 'Collection name already exists'}), 400
        collection.name = data['name']
    
    if 'description' in data:
        collection.description = data['description']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Collection updated successfully',
        'collection': collection.to_dict()
    }), 200

@admin_collections_bp.route('/<int:collection_id>', methods=['DELETE'])
@admin_required
def delete_collection(collection_id):
    """Delete a collection"""
    collection = Collection.query.get(collection_id)
    if not collection:
        return jsonify({'error': 'Collection not found'}), 404
    
    # Check if collection has products
    if len(collection.products) > 0:
        return jsonify({
            'error': f'Cannot delete collection. It has {len(collection.products)} product(s) assigned to it.'
        }), 400
    
    db.session.delete(collection)
    db.session.commit()
    
    return jsonify({'message': 'Collection deleted successfully'}), 200

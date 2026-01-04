from flask import Blueprint, jsonify
from models import Collection

public_collections_bp = Blueprint('public_collections', __name__, url_prefix='/api/collections')

@public_collections_bp.route('', methods=['GET'])
def list_collections():
    """Public: list all collections"""
    collections = Collection.query.order_by(Collection.name).all()
    return jsonify([col.to_dict() for col in collections]), 200

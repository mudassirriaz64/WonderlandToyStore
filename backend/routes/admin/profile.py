from flask import Blueprint, request, jsonify
from middleware.admin_auth import admin_required
from flask_jwt_extended import get_jwt_identity
from models import User, db
from werkzeug.security import generate_password_hash

admin_profile_bp = Blueprint('admin_profile', __name__, url_prefix='/api/admin/profile')

@admin_profile_bp.route('/', methods=['GET'])
@admin_required
def get_profile():
    """Get current admin profile"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user or not user.is_admin:
        return jsonify({'error': 'Admin not found'}), 404
    
    return jsonify(user.to_dict()), 200

@admin_profile_bp.route('/', methods=['PUT'])
@admin_required
def update_profile():
    """Update admin profile"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user or not user.is_admin:
        return jsonify({'error': 'Admin not found'}), 404
    
    data = request.get_json()
    
    # Update fields
    if 'first_name' in data:
        user.first_name = data['first_name']
    if 'last_name' in data:
        user.last_name = data['last_name']
    if 'email' in data:
        # Check if email already exists for another user
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user and existing_user.id != user.id:
            return jsonify({'error': 'Email already in use'}), 400
        user.email = data['email']
    if 'phone' in data:
        user.phone = data['phone']
    if 'address' in data:
        user.address = data['address']
    if 'username' in data:
        # Check if username already exists for another user
        existing_user = User.query.filter_by(username=data['username']).first()
        if existing_user and existing_user.id != user.id:
            return jsonify({'error': 'Username already in use'}), 400
        user.username = data['username']
    
    # Password update (if provided)
    if 'password' in data and data['password']:
        if 'current_password' not in data:
            return jsonify({'error': 'Current password required to change password'}), 400
        
        # Verify current password
        if not user.check_password(data['current_password']):
            return jsonify({'error': 'Current password is incorrect'}), 400
        
        # Set new password
        user.set_password(data['password'])
    
    try:
        db.session.commit()
        return jsonify({
            'message': 'Profile updated successfully',
            'user': user.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


from flask import Blueprint, jsonify, request
from middleware.admin_auth import admin_required
from models import Notification, User, db
from sqlalchemy import or_
from datetime import datetime
import pytz

admin_notifications_bp = Blueprint('admin_notifications', __name__, url_prefix='/api/admin/notifications')

@admin_notifications_bp.route('/', methods=['GET'])
@admin_required
def get_notifications():
    """Get all notifications for admin (unread first)"""
    user_id = request.args.get('user_id')  # Optional filter
    unread_only = request.args.get('unread_only', 'false').lower() == 'true'
    
    query = Notification.query.filter(
        or_(Notification.user_id.is_(None), Notification.user_id == user_id)
    )
    
    if unread_only:
        query = query.filter_by(is_read=False)
    
    notifications = query.order_by(Notification.is_read.asc(), Notification.created_at.desc()).limit(50).all()
    
    # Convert to Pakistan timezone
    try:
        pakistan_tz = pytz.timezone('Asia/Karachi')
        
        def format_notification(notif):
            notif_dict = notif.to_dict()
            # Convert created_at to Pakistan time
            if notif.created_at:
                if notif.created_at.tzinfo is None:
                    # Assume UTC if timezone-naive
                    utc_dt = pytz.utc.localize(notif.created_at)
                else:
                    utc_dt = notif.created_at.astimezone(pytz.utc)
                pakistan_dt = utc_dt.astimezone(pakistan_tz)
                notif_dict['created_at'] = pakistan_dt.isoformat()
                notif_dict['created_at_formatted'] = pakistan_dt.strftime('%Y-%m-%d %H:%M:%S PKT')
            return notif_dict
        
        formatted_notifications = [format_notification(n) for n in notifications]
    except Exception as e:
        # Fallback if pytz is not available or timezone conversion fails
        formatted_notifications = [n.to_dict() for n in notifications]
        # Add basic formatted date if pytz fails
        for notif_dict in formatted_notifications:
            if notif_dict.get('created_at'):
                try:
                    dt = datetime.fromisoformat(notif_dict['created_at'].replace('Z', '+00:00'))
                    notif_dict['created_at_formatted'] = dt.strftime('%Y-%m-%d %H:%M:%S')
                except:
                    pass
    
    return jsonify({
        'notifications': formatted_notifications,
        'unread_count': Notification.query.filter(
            or_(Notification.user_id.is_(None), Notification.user_id == user_id),
            Notification.is_read == False
        ).count()
    }), 200

@admin_notifications_bp.route('/<int:notification_id>/read', methods=['PUT'])
@admin_required
def mark_as_read(notification_id):
    """Mark a notification as read"""
    notification = Notification.query.get_or_404(notification_id)
    notification.is_read = True
    db.session.commit()
    
    return jsonify({'message': 'Notification marked as read', 'notification': notification.to_dict()}), 200

@admin_notifications_bp.route('/read-all', methods=['PUT'])
@admin_required
def mark_all_as_read():
    """Mark all notifications as read for the current admin"""
    user_id = request.json.get('user_id') if request.is_json else None
    
    query = Notification.query.filter(
        or_(Notification.user_id.is_(None), Notification.user_id == user_id),
        Notification.is_read == False
    )
    
    updated = query.update({'is_read': True}, synchronize_session=False)
    db.session.commit()
    
    return jsonify({'message': f'{updated} notifications marked as read'}), 200

@admin_notifications_bp.route('/unread-count', methods=['GET'])
@admin_required
def get_unread_count():
    """Get count of unread notifications"""
    user_id = request.args.get('user_id')
    
    count = Notification.query.filter(
        or_(Notification.user_id.is_(None), Notification.user_id == user_id),
        Notification.is_read == False
    ).count()
    
    return jsonify({'unread_count': count}), 200


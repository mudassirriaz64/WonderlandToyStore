from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Order, db
from datetime import datetime
import stripe
import os

public_payments_bp = Blueprint('public_payments', __name__, url_prefix='/api/payments')

# Initialize Stripe with secret key from environment
stripe.api_key = os.getenv('STRIPE_SECRET_KEY', 'sk_test_51QkE8qP3xYJ9KvZ7example')  # Use test key for development

@public_payments_bp.route('/create-intent', methods=['POST'])
@jwt_required()
def create_payment_intent():
    """Create a Stripe payment intent for an order"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    order_id = data.get('order_id')
    amount = data.get('amount')  # Amount in rupees
    
    if not order_id or not amount:
        return jsonify({'error': 'Order ID and amount are required'}), 400
    
    # Verify order belongs to user
    order = Order.query.filter_by(id=order_id, user_id=user_id).first()
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    
    # Convert amount to paise (Stripe uses smallest currency unit)
    # For INR, Stripe uses rupees, so we multiply by 100 to convert to paise
    amount_in_paise = int(float(amount) * 100)
    
    try:
        # Create payment intent
        intent = stripe.PaymentIntent.create(
            amount=amount_in_paise,
            currency='inr',
            metadata={
                'order_id': str(order_id),
                'user_id': str(user_id)
            },
            description=f'Order #{order_id} - Wonderland Toy Store'
        )
        
        # Update order with payment intent ID
        order.payment_intent_id = intent.id
        order.payment_status = 'pending'
        db.session.commit()
        
        return jsonify({
            'client_secret': intent.client_secret,
            'payment_intent_id': intent.id
        }), 200
        
    except stripe.error.StripeError as e:
        return jsonify({'error': str(e)}), 400

@public_payments_bp.route('/confirm', methods=['POST'])
@jwt_required()
def confirm_payment():
    """Confirm payment after Stripe payment succeeds"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    payment_intent_id = data.get('payment_intent_id')
    
    if not payment_intent_id:
        return jsonify({'error': 'Payment intent ID is required'}), 400
    
    try:
        # Retrieve payment intent from Stripe
        intent = stripe.PaymentIntent.retrieve(payment_intent_id)
        
        # Find order by payment intent ID
        order = Order.query.filter_by(payment_intent_id=payment_intent_id).first()
        if not order:
            return jsonify({'error': 'Order not found'}), 404
        
        # Verify order belongs to user
        if order.user_id != user_id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        # Update order payment status based on Stripe status
        if intent.status == 'succeeded':
            order.payment_status = 'paid'
            order.updated_at = datetime.utcnow()
            db.session.commit()
            
            return jsonify({
                'message': 'Payment confirmed',
                'payment_status': 'paid',
                'order': order.to_dict()
            }), 200
        else:
            order.payment_status = 'failed'
            order.updated_at = datetime.utcnow()
            db.session.commit()
            
            return jsonify({
                'message': 'Payment failed',
                'payment_status': 'failed',
                'order': order.to_dict()
            }), 400
            
    except stripe.error.StripeError as e:
        return jsonify({'error': str(e)}), 400

@public_payments_bp.route('/webhook', methods=['POST'])
def stripe_webhook():
    """Handle Stripe webhook events"""
    payload = request.get_data()
    sig_header = request.headers.get('Stripe-Signature')
    webhook_secret = os.getenv('STRIPE_WEBHOOK_SECRET', '')
    
    try:
        if webhook_secret:
            event = stripe.Webhook.construct_event(
                payload, sig_header, webhook_secret
            )
        else:
            # For development, skip signature verification
            event = stripe.Event.construct_from(json.loads(payload), stripe.api_key)
    except ValueError:
        return jsonify({'error': 'Invalid payload'}), 400
    except stripe.error.SignatureVerificationError:
        return jsonify({'error': 'Invalid signature'}), 400
    
    # Handle the event
    if event['type'] == 'payment_intent.succeeded':
        payment_intent = event['data']['object']
        order = Order.query.filter_by(payment_intent_id=payment_intent['id']).first()
        if order:
            order.payment_status = 'paid'
            order.updated_at = datetime.utcnow()
            db.session.commit()
    
    elif event['type'] == 'payment_intent.payment_failed':
        payment_intent = event['data']['object']
        order = Order.query.filter_by(payment_intent_id=payment_intent['id']).first()
        if order:
            order.payment_status = 'failed'
            order.updated_at = datetime.utcnow()
            db.session.commit()
    
    return jsonify({'status': 'success'}), 200


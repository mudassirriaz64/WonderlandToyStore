import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { paymentAPI } from '../../services/api';

// Initialize Stripe - use your publishable key
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_51QkE8qP3xYJ9KvZ7example');

const StripeCardForm = ({ onSuccess, onError, amount, orderId }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);

  useEffect(() => {
    // Create payment intent when component mounts
    const createPaymentIntent = async () => {
      try {
        const response = await paymentAPI.createIntent({
          order_id: orderId,
          amount: amount
        });

        if (response.data.client_secret) {
          setClientSecret(response.data.client_secret);
        } else {
          setError(response.data.error || 'Failed to initialize payment');
        }
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to initialize payment. Please try again.');
        console.error('Payment intent error:', err);
      }
    };

    if (orderId && amount) {
      createPaymentIntent();
    }
  }, [orderId, amount]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements || !clientSecret) {
      return;
    }

    setProcessing(true);
    setError(null);

    const cardElement = elements.getElement(CardElement);

    try {
      // Confirm payment with Stripe
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: 'Customer',
          },
        }
      });

      if (stripeError) {
        setError(stripeError.message);
        setProcessing(false);
        if (onError) onError(stripeError.message);
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Confirm payment on backend
        try {
          const confirmResponse = await paymentAPI.confirm({
            payment_intent_id: paymentIntent.id
          });

          if (confirmResponse.data.payment_status === 'paid') {
            if (onSuccess) onSuccess(paymentIntent);
          } else {
            setError('Payment confirmation failed. Please contact support.');
            if (onError) onError('Payment confirmation failed');
          }
        } catch (confirmErr) {
          console.error('Payment confirmation error:', confirmErr);
          setError(confirmErr.response?.data?.error || 'Payment succeeded but confirmation failed. Please contact support.');
          if (onError) onError('Payment confirmation failed');
        }
        setProcessing(false);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      setProcessing(false);
      if (onError) onError(err.message);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
      invalid: {
        color: '#9e2146',
      },
    },
    hidePostalCode: true,
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
        <CardElement options={cardElementOptions} />
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
        <p className="text-xs text-blue-800 dark:text-blue-300">
          <strong>Test Card:</strong> 4242 4242 4242 4242 | Any future expiry date | Any CVC
        </p>
      </div>

      <button
        type="submit"
        disabled={!stripe || processing || !clientSecret}
        className="w-full px-6 py-3 bg-brand-500 text-white rounded-lg font-semibold hover:bg-brand-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {processing ? 'Processing Payment...' : `Pay Rs. ${amount.toFixed(2)}`}
      </button>
    </form>
  );
};

const StripePaymentForm = ({ onSuccess, onError, amount, orderId }) => {
  return (
    <Elements stripe={stripePromise}>
      <StripeCardForm
        onSuccess={onSuccess}
        onError={onError}
        amount={amount}
        orderId={orderId}
      />
    </Elements>
  );
};

export default StripePaymentForm;


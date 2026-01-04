import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { orderAPI, couponAPI, paymentAPI } from "../../services/api";
import ButtonHoverTopFlip from "../../components/common/ButtonHoverTopFlip";
import StripePaymentForm from "../../components/customer/StripePaymentForm";
import { CheckCircle, AlertCircle, MapPin, Phone, User, Tag, X } from "lucide-react";

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, loading, refreshCart } = useCart();
  const { user } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    postalCode: "",
    notes: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName:
          prev.fullName ||
          [user.first_name, user.last_name]
            .filter(Boolean)
            .join(" ")
            .trim() ||
          user.username ||
          "",
        phone: prev.phone || user.phone || "",
        address1: prev.address1 || user.address || "",
      }));
    }
  }, [user]);

  const totals = useMemo(() => {
    // Use sale_price if available, otherwise use regular price
    const subtotal = cartItems.reduce(
      (sum, item) => {
        const price = item.product?.sale_price || item.product?.price || 0;
        return sum + price * item.quantity;
      },
      0
    );
    // Remove tax calculation
    const discountAmount = appliedCoupon?.discount_amount || 0;
    const totalBeforeDiscount = subtotal;
    const total = Math.max(0, totalBeforeDiscount - discountAmount);
    return { subtotal, discountAmount, totalBeforeDiscount, total };
  }, [cartItems, appliedCoupon]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code");
      return;
    }

    setCouponError("");
    setValidatingCoupon(true);

    try {
      // Use sale_price if available, otherwise use regular price
      const subtotal = cartItems.reduce(
        (sum, item) => {
          const price = item.product?.sale_price || item.product?.price || 0;
          return sum + price * item.quantity;
        },
        0
      );
      // Remove tax - use subtotal directly
      const orderAmount = subtotal;

      const response = await couponAPI.validate(couponCode.trim(), orderAmount);
      setAppliedCoupon(response.data);
      setCouponCode("");
      setCouponError("");
    } catch (err) {
      setCouponError(err.response?.data?.error || "Invalid coupon code");
      setAppliedCoupon(null);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  const buildShippingAddress = () => {
    const parts = [
      form.fullName,
      form.phone,
      form.address1,
      form.address2,
      [form.city, form.state].filter(Boolean).join(", "),
      form.postalCode ? `Postal: ${form.postalCode}` : "",
      form.notes ? `Notes: ${form.notes}` : "",
    ].filter((line) => line && line.trim() !== "");

    return parts.join("\n");
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.fullName.trim()) {
      setError("Please enter the recipient's full name.");
      return;
    }

    if (!form.phone.trim()) {
      setError("Please enter a contact phone number.");
      return;
    }

    if (!form.address1.trim() || !form.city.trim() || !form.state.trim()) {
      setError("Please complete the shipping address (street, city, state).");
      return;
    }

    if (!form.postalCode.trim()) {
      setError("Please provide a postal / ZIP code.");
      return;
    }

    const shippingAddress = buildShippingAddress();

    if (!cartItems || cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await orderAPI.createOrder({
        shipping_address: shippingAddress,
        payment_method: paymentMethod,
        coupon_id: appliedCoupon?.coupon?.id || null,
      });
      
      const newOrderId = response.data?.id;
      const orderTotal = totals.total;
      
      // If card payment, show Stripe payment form
      if (paymentMethod === "card" && newOrderId) {
        setCreatedOrderId(newOrderId);
        setShowPaymentForm(true);
        setSubmitting(false);
      } else {
        // Cash on delivery - proceed normally
        setSuccess("Order placed successfully.");
        await refreshCart();
        setTimeout(() => {
          if (newOrderId) {
            navigate(`/orders/${newOrderId}`);
          } else {
            navigate("/orders");
          }
        }, 600);
      }
    } catch (err) {
      setError(
        err.response?.data?.error || "Failed to place order. Please try again."
      );
      setSubmitting(false);
    }
  };

  const handlePaymentSuccess = async () => {
    setSuccess("Payment successful! Redirecting to order...");
    await refreshCart();
    setTimeout(() => {
      navigate(`/orders/${createdOrderId}`);
    }, 1500);
  };

  const handlePaymentError = (error) => {
    setError(error || "Payment failed. Please try again.");
    setShowPaymentForm(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center card p-12">
            <h2 className="text-3xl font-display font-bold text-gray-800 mb-4">
              Your cart is empty
            </h2>
            <p className="text-gray-600 mb-8">
              Add some toys to proceed to checkout.
            </p>
            <Link to="/products" className="btn-primary inline-block">
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-display font-bold text-gray-800 mb-8">
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 card p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-primary-600" />
              <h2 className="text-2xl font-semibold text-gray-800">
                Shipping Details
              </h2>
            </div>
            {error && (
              <div className="mb-4 flex items-start gap-2 px-4 py-3 rounded-lg bg-red-50 text-red-700 border border-red-200">
                <AlertCircle className="w-5 h-5 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="mb-4 flex items-start gap-2 px-4 py-3 rounded-lg bg-green-50 text-green-700 border border-green-200">
                <CheckCircle className="w-5 h-5 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handlePlaceOrder} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Full Name
                  </label>
                  <div className="flex items-center gap-2 input-field">
                    <User className="w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={handleChange("fullName")}
                      className="w-full bg-transparent outline-none"
                      placeholder="Recipient name"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <div className="flex items-center gap-2 input-field">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={handleChange("phone")}
                      className="w-full bg-transparent outline-none"
                      placeholder="Contact number"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Street Address
                </label>
                <input
                  type="text"
                  value={form.address1}
                  onChange={handleChange("address1")}
                  className="input-field"
                  placeholder="House number and street"
                />
                <input
                  type="text"
                  value={form.address2}
                  onChange={handleChange("address2")}
                  className="input-field"
                  placeholder="Apartment, suite, etc. (optional)"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    City
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={handleChange("city")}
                    className="input-field"
                    placeholder="City"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    State / Province
                  </label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={handleChange("state")}
                    className="input-field"
                    placeholder="State"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={handleChange("postalCode")}
                    className="input-field"
                    placeholder="ZIP / Postal"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Delivery Notes (optional)
                </label>
                <textarea
                  value={form.notes}
                  onChange={handleChange("notes")}
                  rows="3"
                  className="input-field"
                  placeholder="Gate code, delivery instructions, etc."
                />
              </div>

              {/* Coupon Code Section */}
              <div className="border-t pt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Coupon Code
                </label>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Tag className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="font-semibold text-green-800">
                          {appliedCoupon.coupon.code}
                        </p>
                        <p className="text-sm text-green-600">
                          Discount: Rs. {appliedCoupon.discount_amount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="p-1 hover:bg-green-100 rounded"
                    >
                      <X className="w-4 h-4 text-green-600" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => {
                        setCouponCode(e.target.value.toUpperCase());
                        setCouponError("");
                      }}
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleApplyCoupon();
                        }
                      }}
                      placeholder="Enter coupon code"
                      className="flex-1 input-field"
                    />
                    <ButtonHoverTopFlip
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={validatingCoupon || !couponCode.trim()}
                    >
                      {validatingCoupon ? "Applying..." : "Apply"}
                    </ButtonHoverTopFlip>
                  </div>
                )}
                {couponError && (
                  <p className="mt-2 text-sm text-red-600">{couponError}</p>
                )}
              </div>

              {!showPaymentForm ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Method
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="payment_method"
                          value="cash_on_delivery"
                          checked={paymentMethod === "cash_on_delivery"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        />
                        <span>Cash on Delivery</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="payment_method"
                          value="card"
                          checked={paymentMethod === "card"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        />
                        <span>Card Payment (Stripe)</span>
                      </label>
                    </div>
                    {paymentMethod === "card" && (
                      <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                        <p className="text-sm text-blue-800 dark:text-blue-300 mb-2">
                          <strong>Note:</strong> Card payments are processed securely via Stripe.
                        </p>
                        <p className="text-xs text-blue-600 dark:text-blue-400">
                          After placing your order, you'll complete payment securely. For testing, use card number: 4242 4242 4242 4242
                        </p>
                      </div>
                    )}
                  </div>

                  <ButtonHoverTopFlip
                    type="submit"
                    disabled={submitting}
                    className="w-full"
                  >
                    {submitting ? "Placing order..." : "Place Order"}
                  </ButtonHoverTopFlip>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                    <div className="flex items-center gap-2 text-green-800 dark:text-green-300">
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-semibold">Order Created Successfully!</span>
                    </div>
                    <p className="text-sm text-green-700 dark:text-green-400 mt-2">
                      Please complete payment to finalize your order.
                    </p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Complete Payment
                    </h3>
                    <StripePaymentForm
                      amount={totals.total}
                      orderId={createdOrderId}
                      onSuccess={handlePaymentSuccess}
                      onError={handlePaymentError}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPaymentForm(false);
                      setCreatedOrderId(null);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    Cancel Payment
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Summary */}
          <div className="card p-6 sticky top-24">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Order Summary
            </h2>
            <div className="space-y-3 text-gray-700">
              <div className="flex justify-between">
                <span>Items</span>
                <span>{cartItems.reduce((sum, i) => sum + i.quantity, 0)}</span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>Rs. {totals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({appliedCoupon.coupon.code})</span>
                  <span>-Rs. {totals.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t pt-4">
                <div className="flex justify-between text-xl font-bold text-gray-800">
                  <span>Total</span>
                  <span>Rs. {totals.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3 text-sm text-gray-600">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <div className="truncate mr-2">
                    <p className="font-medium text-gray-800">{item.product?.name}</p>
                    <p className="text-xs text-gray-500">Rs. {item.product?.price?.toFixed(2)} × {item.quantity}</p>
                  </div>
                  <span className="font-semibold">
                    Rs. {(item.product?.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <Link to="/cart" className="inline-block mt-4 text-primary-600 font-semibold">
              Edit cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

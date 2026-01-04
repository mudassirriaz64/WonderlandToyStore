import { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  MdShoppingBag,
  MdLocalShipping,
  MdCheck,
  MdPending,
  MdCancel,
  MdLocationOn,
  MdPayments,
  MdArrowBack,
} from "react-icons/md";
import { orderAPI, reviewAPI, paymentAPI } from "../../services/api";
import { Link } from "react-router-dom";
import ReviewModal from "../../components/customer/ReviewModal";
import StripePaymentForm from "../../components/customer/StripePaymentForm";

const statusSteps = [
  { key: "pending", label: "Pending", icon: <MdPending /> },
  { key: "processing", label: "Processing", icon: <MdShoppingBag /> },
  { key: "shipped", label: "Shipped", icon: <MdLocalShipping /> },
  { key: "delivered", label: "Delivered", icon: <MdCheck /> },
];

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-200",
  processing: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-200",
  shipped: "bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-200",
  delivered: "bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-200",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-200",
};

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [reviewModal, setReviewModal] = useState(null);
  const [userReviews, setUserReviews] = useState({});
  const [showRetryPayment, setShowRetryPayment] = useState(false);
  const [retryPaymentError, setRetryPaymentError] = useState("");

  useEffect(() => {
    fetchOrder();
  }, [id]);

  useEffect(() => {
    if (order && order.status === "delivered") {
      fetchUserReviews();
    }
  }, [order]);

  const fetchOrder = async () => {
    try {
      const response = await orderAPI.getOrderById(id);
      setOrder(response.data);
      setErrorMessage("");
    } catch (error) {
      console.error("Error fetching order:", error);
      setErrorMessage(
        error.response?.data?.error || "Unable to fetch order details"
      );
      if (error.response?.status === 401) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchUserReviews = async () => {
    try {
      const response = await reviewAPI.getMyReviews();
      const reviewsMap = {};
      response.data.forEach((review) => {
        reviewsMap[review.product_id] = review;
      });
      setUserReviews(reviewsMap);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const currentStepIndex = useMemo(() => {
    if (!order) return 0;
    const idx = statusSteps.findIndex((s) => s.key === order.status);
    return idx === -1 ? 0 : idx;
  }, [order]);

  const isCancelled = order?.status === "cancelled";

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20 px-4">
        <div className="max-w-4xl mx-auto py-8 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500" />
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20 px-4">
        <div className="max-w-3xl mx-auto py-12 text-center space-y-4">
          <p className="text-lg text-red-600">{errorMessage}</p>
          <button
            onClick={() => navigate("/orders")}
            className="inline-flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600"
          >
            <MdArrowBack /> Back to Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20 px-4">
      <div className="max-w-5xl mx-auto py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Order #{order.id}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
          <button
            onClick={() => navigate("/orders")}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <MdArrowBack /> Back to Orders
          </button>
        </div>

        {/* Status timeline */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            {statusSteps.map((step, idx) => {
              const isDone = !isCancelled && idx <= currentStepIndex;
              const isActive = !isCancelled && idx === currentStepIndex;
              return (
                <div key={step.key} className="flex-1 min-w-[120px]">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                        isCancelled
                          ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-200"
                          : isDone
                          ? "bg-brand-500 text-white"
                          : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                      }`}
                    >
                      {step.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {step.label}
                      </p>
                      {isActive && !isCancelled && (
                        <p className="text-xs text-gray-500">Current stage</p>
                      )}
                    </div>
                  </div>
                  {idx < statusSteps.length - 1 && (
                    <div
                      className={`h-1 mt-3 rounded-full ${
                        isCancelled
                          ? "bg-red-100 dark:bg-red-500/20"
                          : isDone
                          ? "bg-brand-500"
                          : "bg-gray-200 dark:bg-gray-800"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
          {isCancelled && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-200">
              <MdCancel /> Order cancelled
            </div>
          )}
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 space-y-2">
            <p className="text-sm text-gray-500">Status</p>
            <span
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
                statusColors[order.status] || statusColors.pending
              }`}
            >
              {order.status}
            </span>
          </div>
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 space-y-2">
            <p className="text-sm text-gray-500">Payment Method</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                <MdPayments /> {order.payment_method || "N/A"}
              </div>
              {order.payment_status && (
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    order.payment_status === "paid"
                      ? "bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400"
                      : order.payment_status === "failed"
                      ? "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-400"
                      : "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-400"
                  }`}
                >
                  {order.payment_status.toUpperCase()}
                </span>
              )}
            </div>
            {order.payment_method === "card" && order.payment_status === "failed" && !showRetryPayment && (
              <button
                onClick={() => setShowRetryPayment(true)}
                className="mt-3 w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
              >
                Retry Payment
              </button>
            )}
          </div>
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 space-y-2">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-2xl font-bold text-brand-500">
              Rs. {order.total_amount?.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Shipping and items */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 space-y-3">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <MdLocationOn /> Shipping Address
            </h3>
            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {order.shipping_address || "No address provided"}
            </p>
          </div>

          <div className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Items ({order.items?.length || 0})
            </h3>
            <div className="space-y-3">
              {order.items?.map((item) => {
                const hasReview = userReviews[item.product?.id];
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800 rounded-lg p-4"
                  >
                    <Link to={`/products/${item.product?.id}`}>
                      <img
                        src={
                          item.product?.image_url || "https://via.placeholder.com/80"
                        }
                        alt={item.product?.name}
                        className="w-16 h-16 object-cover rounded hover:opacity-80 transition-opacity cursor-pointer"
                      />
                    </Link>
                    <div className="flex-1">
                      <Link
                        to={`/products/${item.product?.id}`}
                        className="font-medium text-gray-900 dark:text-white hover:text-primary-600"
                      >
                        {item.product?.name}
                      </Link>
                      <p className="text-sm text-gray-500">
                        Qty: {item.quantity} × Rs. {item.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        Rs. {(item.price * item.quantity).toFixed(2)}
                      </p>
                      {order.status === "delivered" && (
                        <button
                          onClick={() =>
                            setReviewModal({
                              product: item.product,
                              existingReview: hasReview,
                            })
                          }
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            hasReview
                              ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                              : "bg-primary-600 text-white hover:bg-primary-700"
                          }`}
                        >
                          {hasReview ? "Edit Review" : "Write Review"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {reviewModal && (
        <ReviewModal
          product={reviewModal.product}
          orderId={parseInt(id)}
          existingReview={reviewModal.existingReview}
          onClose={() => setReviewModal(null)}
          onSuccess={() => {
            fetchUserReviews();
            fetchOrder();
          }}
        />
      )}
    </div>
  );
};

export default OrderDetail;
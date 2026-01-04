import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  MdShoppingBag,
  MdVisibility,
  MdLocalShipping,
  MdCheck,
  MdPending,
  MdCancel,
} from "react-icons/md";
import { orderAPI } from "../../services/api";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await orderAPI.getOrders();
      setOrders(response.data || []);
      setErrorMessage("");
    } catch (error) {
      console.error("Error fetching orders:", error);
      setErrorMessage(error.response?.data?.error || "Failed to load orders");
      if (error.response?.status === 401) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <MdPending className="text-yellow-500" />,
      processing: <MdShoppingBag className="text-blue-500" />,
      shipped: <MdLocalShipping className="text-purple-500" />,
      delivered: <MdCheck className="text-green-500" />,
      cancelled: <MdCancel className="text-red-500" />,
    };
    return icons[status] || icons.pending;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400",
      processing:
        "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400",
      shipped:
        "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400",
      delivered:
        "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400",
      cancelled: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400",
    };
    return colors[status] || colors.pending;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20 px-4">
        <div className="max-w-7xl mx-auto py-8">
          <div className="flex items-center justify-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20 px-4">
      <div className="max-w-7xl mx-auto py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            My Orders
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track and manage your orders
          </p>
        </div>

        {/* Orders List */}
        {orders.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-xl p-12 text-center">
            <MdShoppingBag className="mx-auto text-6xl text-gray-300 dark:text-gray-700 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No orders yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {errorMessage || "Start shopping to see your orders here!"}
            </p>
            <button
              onClick={() => navigate("/products")}
              className="px-6 py-3 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {errorMessage && (
              <div className="px-4 py-3 rounded-lg bg-red-50 text-red-700 border border-red-200">
                {errorMessage}
              </div>
            )}
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-mono font-semibold text-gray-900 dark:text-white">
                        Order #{order.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {getStatusIcon(order.status)}
                        {order.status.charAt(0).toUpperCase() +
                          order.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      {new Date(order.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {order.items?.length || 0} item(s) · Total:{" "}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        Rs. {order.total_amount?.toFixed(2)}
                      </span>
                    </p>
                  </div>

                  {/* Actions */}
                  <button
                      onClick={() => navigate(`/orders/${order.id}`)}
                    className="flex items-center gap-2 px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
                  >
                    <MdVisibility />
                    View Details
                  </button>
                </div>

                {/* Order Items Preview */}
                {order.items && order.items.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                    <div className="flex gap-2 overflow-x-auto">
                      {order.items.slice(0, 4).map((item, index) => (
                        <img
                          key={index}
                          src={item.product?.image_url}
                          alt={item.product?.name}
                          className="w-16 h-16 object-cover rounded border border-gray-200 dark:border-gray-700"
                        />
                      ))}
                      {order.items.length > 4 && (
                        <div className="w-16 h-16 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700">
                          <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                            +{order.items.length - 4}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default MyOrders;

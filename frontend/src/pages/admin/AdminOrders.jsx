import { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  MdSearch,
  MdFilterList,
  MdVisibility,
  MdCheck,
  MdClose,
  MdLocalShipping,
  MdPending,
  MdPrint,
  MdDelete,
} from "react-icons/md";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [rowUpdatingId, setRowUpdatingId] = useState(null);
  const [toasts, setToasts] = useState([]);

  const statuses = [
    { value: "", label: "All Orders", color: "gray" },
    {
      value: "pending",
      label: "Pending",
      color: "yellow",
      icon: <MdPending />,
    },
    {
      value: "processing",
      label: "Processing",
      color: "blue",
      icon: <MdFilterList />,
    },
    {
      value: "shipped",
      label: "Shipped",
      color: "purple",
      icon: <MdLocalShipping />,
    },
    {
      value: "delivered",
      label: "Delivered",
      color: "green",
      icon: <MdCheck />,
    },
    { value: "cancelled", label: "Cancelled", color: "red", icon: <MdClose /> },
  ];

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const pushToast = (message, type = "info") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("admin_token");
      const params = {};
      if (statusFilter) params.status = statusFilter;

      const response = await axios.get(
        `${API_URL}/api/admin/orders`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params,
        }
      );
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const viewOrderDetails = async (orderId) => {
    try {
      const token = localStorage.getItem("admin_token");
      const response = await axios.get(
        `${API_URL}/api/admin/orders/${orderId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setSelectedOrder(response.data);
      setShowDetailsModal(true);
    } catch (error) {
      console.error("Error fetching order details:", error);
      alert("Failed to load order details");
    }
  };

  const handlePrintInvoice = () => {
    if (!selectedOrder) return;
    
    const printWindow = window.open('', '_blank');
    // Calculate totals correctly
    const subtotalBeforeTax = selectedOrder.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0;
    const discount = selectedOrder.discount_amount || 0;
    const subtotalAfterDiscount = Math.max(0, subtotalBeforeTax - discount);
    const tax = subtotalAfterDiscount * 0.1;
    const total = subtotalAfterDiscount + tax;
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice #${selectedOrder.id}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
            .invoice-header { border-bottom: 3px solid #8B5CF6; padding-bottom: 20px; margin-bottom: 30px; }
            .invoice-header h1 { color: #8B5CF6; font-size: 32px; margin-bottom: 10px; }
            .invoice-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
            .info-section { flex: 1; }
            .info-section h3 { margin-bottom: 10px; color: #666; font-size: 14px; text-transform: uppercase; }
            .info-section p { margin: 5px 0; }
            .items-table { width: 100%; border-collapse: collapse; margin: 30px 0; }
            .items-table th { background: #f5f5f5; padding: 12px; text-align: left; border-bottom: 2px solid #ddd; }
            .items-table td { padding: 12px; border-bottom: 1px solid #eee; }
            .items-table tr:last-child td { border-bottom: none; }
            .text-right { text-align: right; }
            .totals { margin-top: 30px; float: right; width: 300px; }
            .totals-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .totals-row.total { font-weight: bold; font-size: 18px; border-top: 2px solid #333; border-bottom: 2px solid #333; padding: 15px 0; margin-top: 10px; }
            .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666; font-size: 12px; }
            @media print {
              body { padding: 20px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="invoice-header">
            <h1>INVOICE</h1>
            <p>Order #${selectedOrder.id}</p>
            <p>Date: ${new Date(selectedOrder.created_at).toLocaleString()}</p>
          </div>
          
          <div class="invoice-info">
            <div class="info-section">
              <h3>Bill To</h3>
              <p><strong>${selectedOrder.user?.first_name || ''} ${selectedOrder.user?.last_name || ''}</strong></p>
              <p>${selectedOrder.user?.email || ''}</p>
              <p>${selectedOrder.user?.phone || ''}</p>
            </div>
            <div class="info-section">
              <h3>Ship To</h3>
              <p style="white-space: pre-line">${selectedOrder.shipping_address || ''}</p>
            </div>
          </div>
          
          <table class="items-table">
            <thead>
              <tr>
                <th>Item</th>
                <th class="text-right">Quantity</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${selectedOrder.items?.map(item => `
                <tr>
                  <td>
                    <strong>${item.product?.name || 'Product'}</strong>
                  </td>
                  <td class="text-right">${item.quantity}</td>
                  <td class="text-right">Rs. ${item.price?.toFixed(2) || '0.00'}</td>
                  <td class="text-right">Rs. ${((item.price || 0) * (item.quantity || 0)).toFixed(2)}</td>
                </tr>
              `).join('') || ''}
            </tbody>
          </table>
          
          <div class="totals">
            <div class="totals-row">
              <span>Subtotal:</span>
              <span>Rs. ${subtotalBeforeTax.toFixed(2)}</span>
            </div>
            ${discount > 0 ? `
            <div class="totals-row">
              <span>Discount:</span>
              <span>-Rs. ${discount.toFixed(2)}</span>
            </div>
            ` : ''}
            <div class="totals-row">
              <span>Tax (10%):</span>
              <span>Rs. ${tax.toFixed(2)}</span>
            </div>
            <div class="totals-row total">
              <span>Total:</span>
              <span>Rs. ${total.toFixed(2)}</span>
            </div>
            <div class="totals-row" style="margin-top: 10px;">
              <span>Payment Method:</span>
              <span>${selectedOrder.payment_method || 'N/A'}</span>
            </div>
            <div class="totals-row">
              <span>Status:</span>
              <span style="text-transform: capitalize;">${selectedOrder.status || 'N/A'}</span>
            </div>
          </div>
          
          <div class="footer">
            <p>Thank you for your business!</p>
            <p>Wonderland Toy Store</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm(`Are you sure you want to delete order #${orderId}? This action cannot be undone.`)) {
      return;
    }

    try {
      const token = localStorage.getItem("admin_token");
      await axios.delete(
        `${API_URL}/api/admin/orders/${orderId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      pushToast("Order deleted successfully", "success");
      setShowDetailsModal(false);
      setSelectedOrder(null);
      fetchOrders();
    } catch (error) {
      console.error("Error deleting order:", error);
      pushToast(
        error.response?.data?.error || "Failed to delete order",
        "error"
      );
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingStatus(true);
    setRowUpdatingId(orderId);
    try {
      const token = localStorage.getItem("admin_token");
      await axios.patch(
        `${API_URL}/api/admin/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchOrders();
      // Check inventory for this order
      try {
        const detail = await axios.get(
          `${API_URL}/api/admin/orders/${orderId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const lowStock = (detail.data.items || []).filter(
          (item) => item.product?.stock_quantity !== undefined && item.product.stock_quantity <= 5
        );
        if (lowStock.length > 0) {
          const names = lowStock.slice(0, 3).map((i) => i.product?.name).join(", ");
          pushToast(
            `Low inventory alert: ${names}${lowStock.length > 3 ? "…" : ""}`,
            "warn"
          );
        }
      } catch (detailErr) {
        console.error("Error fetching order for inventory check:", detailErr);
      }
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
      pushToast("Order status updated", "success");
    } catch (error) {
      console.error("Error updating status:", error);
      pushToast("Failed to update order status", "error");
    } finally {
      setUpdatingStatus(false);
      setRowUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    const statusObj = statuses.find((s) => s.value === status);
    const colorMap = {
      yellow:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400",
      blue: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400",
      purple:
        "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400",
      green:
        "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400",
      red: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400",
    };

    return (
      <span
        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
          colorMap[statusObj?.color] || colorMap.gray
        }`}
      >
        {statusObj?.icon}
        {statusObj?.label || status}
      </span>
    );
  };

  const filteredOrders = orders.filter(
    (order) =>
      order.id.toString().includes(searchTerm) ||
      order.user?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>

        {/* Toasts */}
        <div className="fixed top-4 right-4 z-50 space-y-2">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-3 rounded-lg shadow-lg text-white text-sm flex items-center gap-2 ${
                toast.type === "success"
                  ? "bg-green-600"
                  : toast.type === "error"
                  ? "bg-red-600"
                  : toast.type === "warn"
                  ? "bg-amber-600"
                  : "bg-gray-800"
              }`}
            >
              {toast.message}
            </div>
          ))}
        </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Orders
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage and track customer orders
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by order ID, customer name or email..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Status Filter */}
          <div className="flex gap-2 flex-wrap">
            {statuses.map((status) => (
              <button
                key={status.value}
                onClick={() => setStatusFilter(status.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === status.value
                    ? "bg-brand-500 text-white"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                {status.label}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Order ID
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Items
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Total
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Update
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Date
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm font-semibold text-gray-900 dark:text-white">
                        #{order.id}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {order.user?.first_name} {order.user?.last_name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {order.user?.email}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                      {order.items?.length || 0} items
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">
                      Rs. {order.total_amount?.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        disabled={updatingStatus || rowUpdatingId === order.id}
                        className="text-sm border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      >
                        {statuses
                          .filter((s) => s.value)
                          .map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => viewOrderDetails(order.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm font-medium"
                      >
                        <MdVisibility />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">
                No orders found
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {showDetailsModal && selectedOrder && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setShowDetailsModal(false)}
        >
          <div
            className="bg-white dark:bg-gray-900 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Order #{selectedOrder.id}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {new Date(selectedOrder.created_at).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                <MdClose className="text-xl" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6" style={{ maxHeight: 'calc(90vh - 220px)' }}>
              {/* Customer Info */}
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Customer Information
                </h4>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <p className="text-sm">
                    <span className="font-medium">Name:</span>{" "}
                    {selectedOrder.user?.first_name}{" "}
                    {selectedOrder.user?.last_name}
                  </p>
                  <p className="text-sm mt-1">
                    <span className="font-medium">Email:</span>{" "}
                    {selectedOrder.user?.email}
                  </p>
                  <p className="text-sm mt-1">
                    <span className="font-medium">Phone:</span>{" "}
                    {selectedOrder.user?.phone || "N/A"}
                  </p>
                </div>
              </div>

              {/* Shipping Address */}
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Shipping Address
                </h4>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <p className="text-sm">
                    {selectedOrder.shipping_address || "No address provided"}
                  </p>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Order Items
                </h4>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 rounded-lg p-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.product?.image_url}
                          alt={item.product?.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {item.product?.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        Rs. {(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Status */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Payment Status:
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      selectedOrder.payment_method === "cash_on_delivery"
                        ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                        : selectedOrder.payment_status === "paid"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : selectedOrder.payment_status === "failed"
                        ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                        : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                    }`}
                  >
                    {selectedOrder.payment_method === "cash_on_delivery"
                      ? "Cash on Delivery"
                      : (selectedOrder.payment_status || "Pending").toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Order Summary */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                {(() => {
                  const subtotal = selectedOrder.total_amount - (selectedOrder.discount_amount || 0);
                  const tax = subtotal * 0.1;
                  const subtotalBeforeTax = subtotal - tax;
                  return (
                    <>
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-600 dark:text-gray-400">
                          Subtotal
                        </span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                          Rs. {subtotalBeforeTax.toFixed(2)}
                        </span>
                      </div>
                      {selectedOrder.discount_amount > 0 && (
                        <div className="flex justify-between mb-2 text-green-600">
                          <span>Discount</span>
                          <span className="font-semibold">
                            -Rs. {selectedOrder.discount_amount.toFixed(2)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-600 dark:text-gray-400">
                          Tax (10%)
                        </span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                          Rs. {tax.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-lg font-bold mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <span className="text-gray-900 dark:text-white">Total</span>
                        <span className="text-brand-500">
                          Rs. {selectedOrder.total_amount?.toFixed(2)}
                        </span>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Status Update */}
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Update Status
                </h4>
                <div className="flex gap-2 flex-wrap">
                  {statuses.slice(1).map((status) => (
                    <button
                      key={status.value}
                      onClick={() =>
                        updateOrderStatus(selectedOrder.id, status.value)
                      }
                      disabled={
                        updatingStatus || selectedOrder.status === status.value
                      }
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 ${
                        selectedOrder.status === status.value
                          ? "bg-brand-500 text-white"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                      }`}
                    >
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <button
                onClick={() => handleDeleteOrder(selectedOrder.id)}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
              >
                <MdDelete className="w-4 h-4" />
                Delete Order
              </button>
              <div className="flex gap-3">
                <button
                  onClick={handlePrintInvoice}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                >
                  <MdPrint className="w-4 h-4" />
                  Print Invoice
                </button>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;

import { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  MdShoppingCart,
  MdAttachMoney,
  MdInventory,
  MdPeople,
  MdTrendingUp,
  MdWarning,
  MdLink,
} from "react-icons/md";
import { Link } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import axios from "axios";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [salesData, setSalesData] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("admin_token");
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch all data in parallel
      const [ordersRes, productsRes, usersRes, salesRes] = await Promise.all([
        axios.get("http://localhost:5000/api/admin/orders/stats", { headers }),
        axios.get("http://localhost:5000/api/admin/products", { headers }),
        axios.get("http://localhost:5000/api/admin/users", { headers }),
        axios.get("http://localhost:5000/api/admin/analytics/sales?period=7", {
          headers,
        }),
      ]);

      // Set stats
      setStats({
        totalRevenue: ordersRes.data.total_revenue || 0,
        totalOrders: ordersRes.data.total_orders || 0,
        totalProducts:
          productsRes.data.total || productsRes.data.products?.length || 0,
        totalCustomers: usersRes.data.total || usersRes.data.users?.length || 0,
      });

      // Set sales data for chart - handle array response
      const salesArray = Array.isArray(salesRes.data) ? salesRes.data : (salesRes.data?.sales_data || []);
      setSalesData(salesArray);

      // Get recent orders
      const recentOrdersRes = await axios.get(
        "http://localhost:5000/api/admin/orders?per_page=5",
        { headers }
      );
      setRecentOrders(recentOrdersRes.data.orders || []);

      // Get low stock products
      const allProducts = productsRes.data.products || [];
      const lowStock = allProducts.filter(
        (p) => p.stock_quantity < 10 && p.stock_quantity > 0
      );
      setLowStockProducts(lowStock.slice(0, 5));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-700",
      processing: "bg-blue-100 text-blue-700",
      shipped: "bg-purple-100 text-purple-700",
      delivered: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
    };
    return colors[status] || colors.pending;
  };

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
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Welcome back! Here's what's happening with your store.
          </p>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Total Revenue
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  Rs. {stats.totalRevenue.toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-500/20 rounded-lg">
                <MdAttachMoney className="text-2xl text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-4 text-sm text-green-600">
              <MdTrendingUp />
              <span>All time</span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Total Orders
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalOrders}
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-500/20 rounded-lg">
                <MdShoppingCart className="text-2xl text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-500">
              <span>Completed orders</span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Products
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalProducts}
                </p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-500/20 rounded-lg">
                <MdInventory className="text-2xl text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-500">
              <span>In catalog</span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Customers
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalCustomers}
                </p>
              </div>
              <div className="p-3 bg-orange-100 dark:bg-orange-500/20 rounded-lg">
                <MdPeople className="text-2xl text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-500">
              <span>Registered users</span>
            </div>
          </div>
        </div>

        {/* Charts and Tables Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Chart */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Sales Last 7 Days
            </h3>
            {salesData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1F2937",
                      border: "none",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="#8B5CF6"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                No sales data available
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Orders
              </h3>
              <Link
                to="/admin/orders"
                className="text-sm text-brand-600 hover:text-brand-700 font-medium"
              >
                View All →
              </Link>
            </div>
            <div className="space-y-3">
              {recentOrders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800 last:border-0"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">
                      Order #{order.id}
                    </p>
                    <p className="text-sm text-gray-500">
                      {order.user?.username || "Guest"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      Rs. {order.total_amount.toFixed(2)}
                    </p>
                    <span
                      className={`inline-block px-2 py-0.5 text-xs rounded-full ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
              {recentOrders.length === 0 && (
                <p className="text-center text-gray-500 py-8">
                  No recent orders
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 && (
          <div className="bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/30 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <MdWarning className="text-2xl text-yellow-600 dark:text-yellow-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Low Stock Alert
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {lowStockProducts.map((product) => (
                <Link
                  key={product.id}
                  to={`/admin/products/edit/${product.id}`}
                  className="bg-white dark:bg-gray-900 rounded-lg p-3 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-12 h-12 object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">
                      {product.name}
                    </p>
                    <p className="text-sm text-red-600 dark:text-red-400">
                      Only {product.stock_quantity} left
                    </p>
                  </div>
                  <MdLink className="text-gray-400" />
                </Link>
              ))}
            </div>
            <div className="mt-4 text-center">
              <Link
                to="/admin/products"
                className="text-sm text-brand-600 hover:text-brand-700 font-medium"
              >
                View All Products →
              </Link>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Dashboard;

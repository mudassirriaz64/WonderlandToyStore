import { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  MdTrendingUp,
  MdAttachMoney,
  MdShoppingCart,
  MdInventory,
  MdDateRange,
  MdDownload,
} from "react-icons/md";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Analytics = () => {
  const [overview, setOverview] = useState(null);
  const [salesData, setSalesData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState(7); // days

  const COLORS = ["#8B5CF6", "#EC4899", "#10B981", "#F59E0B", "#3B82F6"];

  const handleExport = async (period) => {
    try {
      const token = localStorage.getItem("admin_token");
      const headers = { Authorization: `Bearer ${token}` };
      
      const response = await axios.get(
        `${API_URL}/api/admin/analytics/export?period=${period}&format=csv`,
        { 
          headers,
          responseType: 'blob'
        }
      );
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `sales_export_${period}days_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Error exporting data:", error);
      alert("Failed to export data");
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem("admin_token");
      
      if (!token) {
        console.error("No authentication token found");
        setError("No authentication token found. Please log in again.");
        setLoading(false);
        return;
      }
      
      const headers = { Authorization: `Bearer ${token}` };
      
      console.log("Fetching analytics data...");

      // Fetch Overview
      const overviewRes = await axios.get(
        `${API_URL}/api/admin/analytics/overview`,
        { headers }
      );
      console.log("Overview data:", overviewRes.data);
      setOverview(overviewRes.data);

      // Fetch Sales Trend
      const salesRes = await axios.get(
        `${API_URL}/api/admin/analytics/sales?period=${timeRange}`,
        { headers }
      );
      console.log("Sales data:", salesRes.data);
      setSalesData(salesRes.data || []);

      // Fetch Top Products
      const productsRes = await axios.get(
        `${API_URL}/api/admin/analytics/products`,
        { headers }
      );
      console.log("Products data:", productsRes.data);
      // Use actual sales data from best_sellers
      const enhancedProducts = (productsRes.data?.best_sellers || [])
        .map((p) => ({
          name: p.name,
          value: p.total_sold || 0,
          revenue: p.total_revenue || 0,
        }))
        .sort((a, b) => b.value - a.value);

      setTopProducts(enhancedProducts.slice(0, 5));
      setError(null);
      console.log("Analytics data loaded successfully");
    } catch (error) {
      console.error("Error fetching analytics:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);
      setError(error.response?.data?.message || error.message || "Failed to load analytics data");
      // Set default values on error
      setOverview({
        total_revenue: 0,
        revenue_last_30_days: 0,
        revenue_growth_percentage: 0,
        total_orders: 0
      });
      setSalesData([]);
      setTopProducts([]);
    } finally {
      setLoading(false);
    }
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

  if (!overview) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-xl text-gray-500 dark:text-gray-400 mb-4">
              No analytics data available
            </p>
            {error && (
              <p className="text-sm text-red-500 mb-4">{error}</p>
            )}
            <button
              onClick={fetchAnalytics}
              className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600"
            >
              Retry
            </button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Analytics
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Detailed insights into store performance
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              {[7, 15, 30, 90].map((days) => (
                <button
                  key={days}
                  onClick={() => setTimeRange(days)}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                    timeRange === days
                      ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                      : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  Last {days} Days
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleExport(timeRange)}
                className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
              >
                <MdDownload />
                Export ({timeRange} days)
              </button>
              <button
                onClick={() => handleExport('month')}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
              >
                <MdDownload />
                Export (Month)
              </button>
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-500/20 rounded-lg">
                <MdAttachMoney className="text-2xl text-purple-600 dark:text-purple-400" />
              </div>
              {overview?.revenue_growth_percentage !== 0 && (
                <span
                  className={`text-xs font-bold px-2 py-1 rounded-full ${
                    (overview?.revenue_growth_percentage || 0) > 0
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {(overview?.revenue_growth_percentage || 0) > 0 ? "+" : ""}
                  {(overview?.revenue_growth_percentage || 0).toFixed(1)}%
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Revenue
            </p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              Rs. {(overview?.total_revenue || 0).toFixed(2)}
            </h3>
            <p className="text-xs text-gray-400 mt-2">
              Rs. {(overview?.revenue_last_30_days || 0).toFixed(2)} in last 30 days
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-500/20 rounded-lg">
                <MdShoppingCart className="text-2xl text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Orders
            </p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {overview?.total_orders || 0}
            </h3>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 dark:bg-green-500/20 rounded-lg">
                <MdTrendingUp className="text-2xl text-green-600 dark:text-green-400" />
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Conversion Rate
            </p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              3.2%
            </h3>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-500/20 rounded-lg">
                <MdInventory className="text-2xl text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Avg. Order Value
            </p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              Rs.{" "}
              {(
                (overview?.total_revenue || 0) / ((overview?.total_orders || 1) || 1)
              ).toFixed(2)}
            </h3>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Trend */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
              Sales Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#374151"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  stroke="#9CA3AF"
                  tick={{ fontSize: 12 }}
                />
                <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                  itemStyle={{ color: "#fff" }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#8B5CF6"
                  fillOpacity={1}
                  fill="url(#colorSales)"
                  name="Revenue"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Orders Trend */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
              Orders Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#374151"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  stroke="#9CA3AF"
                  tick={{ fontSize: 12 }}
                />
                <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                  cursor={{ fill: "#374151", opacity: 0.2 }}
                />
                <Bar dataKey="orders" fill="#EC4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
              Top Selling Products
            </h3>
            {topProducts.length > 0 ? (
              <div className="space-y-4">
                {topProducts.map((product, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-bold text-gray-600 dark:text-gray-400">
                        {index + 1}
                      </span>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {product.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand-500 rounded-full"
                          style={{
                            width: `${
                              (product.value / topProducts[0].value) * 100
                            }%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {product.value} sold
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400">No products data available</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Analytics;

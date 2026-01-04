import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { NotificationProvider } from "./context/NotificationContext";
import Layout from "./components/customer/layout/Layout";
import ClickSpark from "./components/common/ClickSpark";
import ScrollToTop from "./components/common/ScrollToTop";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";

// Customer Pages
import Home from "./pages/customer/Home";
import Products from "./pages/customer/Products";
import ProductDetail from "./pages/customer/ProductDetail";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/Checkout";
import Login from "./pages/customer/Login";
import ForgotPassword from "./pages/customer/ForgotPassword";
import Register from "./pages/customer/Register";
import MyOrders from "./pages/customer/MyOrders";
import Profile from "./pages/customer/Profile";
import OrderDetail from "./pages/customer/OrderDetail";
import Wishlist from "./pages/customer/Wishlist";
import MyReviews from "./pages/customer/MyReviews";
import Search from "./pages/customer/Search";

// Admin Pages
import AdminLogin from "./pages/AdminLogin";
import Dashboard from "./pages/admin/Dashboard";
import AdminCollections from "./pages/admin/AdminCollections";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminProductDetail from "./pages/admin/AdminProductDetail";
import AddProduct from "./pages/admin/AddProduct";
import EditProduct from "./pages/admin/EditProduct";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminUsers from "./pages/admin/AdminUsers";
import Analytics from "./pages/admin/Analytics";
import AdminCoupons from "./pages/admin/AdminCoupons";
import AdminSales from "./pages/admin/AdminSales";
import AdminProfile from "./pages/admin/AdminProfile";
import Notifications from "./pages/admin/Notifications";

function App() {
  return (
    <ClickSpark
      sparkColor="#ff6b9d"
      sparkSize={12}
      sparkRadius={20}
      sparkCount={8}
      duration={500}
      easing="ease-out"
    >
      <Router>
        <ScrollToTop />
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <NotificationProvider>
              <Routes>
              {/* Admin Login */}
              <Route path="/admin" element={<AdminLogin />} />

              {/* Admin Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedAdminRoute>
                    <Dashboard />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/collections"
                element={
                  <ProtectedAdminRoute>
                    <AdminCollections />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/products"
                element={
                  <ProtectedAdminRoute>
                    <AdminProducts />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/products/new"
                element={
                  <ProtectedAdminRoute>
                    <AddProduct />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/products/edit/:id"
                element={
                  <ProtectedAdminRoute>
                    <EditProduct />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/products/detail/:id"
                element={
                  <ProtectedAdminRoute>
                    <AdminProductDetail />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/orders"
                element={
                  <ProtectedAdminRoute>
                    <AdminOrders />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/analytics"
                element={
                  <ProtectedAdminRoute>
                    <Analytics />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedAdminRoute>
                    <AdminUsers />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/coupons"
                element={
                  <ProtectedAdminRoute>
                    <AdminCoupons />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/sales"
                element={
                  <ProtectedAdminRoute>
                    <AdminSales />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/profile"
                element={
                  <ProtectedAdminRoute>
                    <AdminProfile />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/notifications"
                element={
                  <ProtectedAdminRoute>
                    <Notifications />
                  </ProtectedAdminRoute>
                }
              />

              {/* Public Routes */}
              <Route
                path="/"
                element={
                  <Layout>
                    <Home />
                  </Layout>
                }
              />
              <Route
                path="/products"
                element={
                  <Layout>
                    <Products />
                  </Layout>
                }
              />
              <Route
                path="/search"
                element={
                  <Layout>
                    <Search />
                  </Layout>
                }
              />
              <Route
                path="/products/:id"
                element={
                  <Layout>
                    <ProductDetail />
                  </Layout>
                }
              />
              <Route
                path="/cart"
                element={
                  <Layout>
                    <Cart />
                  </Layout>
                }
              />
              <Route
                path="/checkout"
                element={
                  <Layout>
                    <Checkout />
                  </Layout>
                }
              />
              <Route
                path="/orders"
                element={
                  <Layout>
                    <MyOrders />
                  </Layout>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <Layout>
                    <Wishlist />
                  </Layout>
                }
              />
              <Route
                path="/orders/:id"
                element={
                  <Layout>
                    <OrderDetail />
                  </Layout>
                }
              />
              <Route
                path="/profile"
                element={
                  <Layout>
                    <Profile />
                  </Layout>
                }
              />
              <Route
                path="/reviews"
                element={
                  <Layout>
                    <MyReviews />
                  </Layout>
                }
              />
              <Route
                path="/login"
                element={
                  <Layout>
                    <Login />
                  </Layout>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <Layout>
                    <ForgotPassword />
                  </Layout>
                }
              />
              <Route
                path="/register"
                element={
                  <Layout>
                    <Register />
                  </Layout>
                }
              />
              </Routes>
              </NotificationProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </Router>
    </ClickSpark>
  );
}

export default App;

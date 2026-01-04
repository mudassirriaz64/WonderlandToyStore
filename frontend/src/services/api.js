import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests if available
api.interceptors.request.use(
    (config) => {
        // Check if this is an admin endpoint
        const isAdminEndpoint = config.url.includes('/admin/');
        
        // Use appropriate token
        const token = isAdminEndpoint 
            ? localStorage.getItem('admin_token')
            : localStorage.getItem('customer_token');
            
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Product API
export const productAPI = {
    getAll: (params) => api.get('/api/products/', { params }),
    getById: (id) => api.get(`/api/products/${id}`),
    getFeatured: () => api.get('/api/products/featured'),
    create: (data) => api.post('/api/products/', data),
    update: (id, data) => api.put(`/api/products/${id}`, data),
    delete: (id) => api.delete(`/api/products/${id}`),
};

// User API
export const userAPI = {
    register: (data) => api.post('/api/users/register', data),
    login: (data) => api.post('/api/users/login', data),
    getProfile: () => api.get('/api/users/profile'),
    updateProfile: (data) => api.put('/api/users/profile', data),
    changePassword: (data) => api.put('/api/users/change-password', data),
    uploadAvatar: (file) => {
        const formData = new FormData();
        formData.append('avatar', file);
        return api.post('/api/users/avatar', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
};

// Cart API
export const cartAPI = {
    getCart: () => api.get('/api/cart/'),
    addToCart: (data) => api.post('/api/cart/add', data),
    updateCartItem: (id, data) => api.put(`/api/cart/${id}`, data),
    removeFromCart: (id) => api.delete(`/api/cart/${id}`),
    clearCart: () => api.delete('/api/cart/clear'),
};

// Order API
export const orderAPI = {
    getOrders: () => api.get('/api/orders/'),
    getOrderById: (id) => api.get(`/api/orders/${id}`),
    createOrder: (data) => api.post('/api/orders/create', data),
    updateOrderStatus: (id, data) => api.put(`/api/orders/${id}/status`, data),
};

// Wishlist API
export const wishlistAPI = {
    getAll: () => api.get('/api/wishlist/'),
    add: (productId) => api.post('/api/wishlist/add', { product_id: productId }),
    remove: (itemId) => api.delete(`/api/wishlist/${itemId}`),
    removeByProduct: (productId) => api.delete(`/api/wishlist/product/${productId}`),
    clear: () => api.delete('/api/wishlist/clear'),
};

// Reviews API
export const reviewAPI = {
    getByProduct: (productId) => api.get(`/api/reviews/product/${productId}`),
    getMyReviews: () => api.get('/api/reviews/my-reviews'),
    create: (data) => api.post('/api/reviews/', data),
    update: (reviewId, data) => api.put(`/api/reviews/${reviewId}`, data),
    delete: (reviewId) => api.delete(`/api/reviews/${reviewId}`),
};

// Coupons API (Public - for validation)
export const couponAPI = {
    validate: (code, orderAmount) => api.post(`/api/coupons/validate/${code}`, { order_amount: orderAmount }),
};

// Admin Coupons API
export const adminCouponAPI = {
    getAll: () => api.get('/api/admin/coupons/'),
    getById: (id) => api.get(`/api/admin/coupons/${id}`),
    create: (data) => api.post('/api/admin/coupons/', data),
    update: (id, data) => api.put(`/api/admin/coupons/${id}`, data),
    delete: (id) => api.delete(`/api/admin/coupons/${id}`),
};

// Admin Sales API
export const adminSaleAPI = {
    getAll: () => api.get('/api/admin/sales/'),
    getById: (id) => api.get(`/api/admin/sales/${id}`),
    create: (data) => api.post('/api/admin/sales/', data),
    update: (id, data) => api.put(`/api/admin/sales/${id}`, data),
    delete: (id) => api.delete(`/api/admin/sales/${id}`),
};

// Admin Notifications API
export const adminNotificationAPI = {
    getAll: (params) => api.get('/api/admin/notifications/', { params }),
    markAsRead: (id) => api.put(`/api/admin/notifications/${id}/read`),
    markAllAsRead: (userId) => api.put('/api/admin/notifications/read-all', { user_id: userId }),
    getUnreadCount: (params) => api.get('/api/admin/notifications/unread-count', { params }),
};

// Admin Profile API
export const adminProfileAPI = {
    get: () => api.get('/api/admin/profile/'),
    update: (data) => api.put('/api/admin/profile/', data),
};

// Payment API
export const paymentAPI = {
    createIntent: (data) => api.post('/api/payments/create-intent', data),
    confirm: (data) => api.post('/api/payments/confirm', data),
};

export default api;

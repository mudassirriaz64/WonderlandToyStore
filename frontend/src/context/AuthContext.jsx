import { createContext, useContext, useState, useEffect } from 'react';
import { userAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is logged in on mount (customers only)
        const token = localStorage.getItem('customer_token');
        const savedUser = localStorage.getItem('customer_user');

        if (token && savedUser) {
            const userData = JSON.parse(savedUser);
            // Only set user if they are NOT an admin
            if (!userData.is_admin) {
                setUser(userData);
            }
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        try {
            const response = await userAPI.login({ username, password });
            const { access_token, user: userData } = response.data;

            // Don't allow admin users to login as customers
            if (userData.is_admin) {
                return {
                    success: false,
                    error: 'Please use the admin portal to login'
                };
            }

            localStorage.setItem('customer_token', access_token);
            localStorage.setItem('customer_user', JSON.stringify(userData));
            setUser(userData);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || 'Login failed'
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await userAPI.register(userData);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || 'Registration failed'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('customer_token');
        localStorage.removeItem('customer_user');
        setUser(null);
    };

    const updateUser = (userData) => {
        // Only update if not admin
        if (!userData.is_admin) {
            localStorage.setItem('customer_user', JSON.stringify(userData));
            setUser(userData);
        }
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

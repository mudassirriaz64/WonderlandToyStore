import { createContext, useContext, useEffect, useState } from 'react';
import { wishlistAPI } from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const useWishlist = () => {
    const ctx = useContext(WishlistContext);
    if (!ctx) {
        throw new Error('useWishlist must be used within a WishlistProvider');
    }
    return ctx;
};

export const WishlistProvider = ({ children }) => {
    const { isAuthenticated } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            fetchWishlist();
        } else {
            setItems([]);
        }
    }, [isAuthenticated]);

    const fetchWishlist = async () => {
        try {
            setLoading(true);
            const res = await wishlistAPI.getAll();
            setItems(res.data || []);
        } catch (err) {
            console.error('Error fetching wishlist:', err);
        } finally {
            setLoading(false);
        }
    };

    const add = async (productId) => {
        if (!isAuthenticated) return { success: false, error: 'Login required' };
        try {
            await wishlistAPI.add(productId);
            await fetchWishlist();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.error || 'Failed to add to wishlist' };
        }
    };

    const remove = async (itemId) => {
        try {
            await wishlistAPI.remove(itemId);
            await fetchWishlist();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.error || 'Failed to remove item' };
        }
    };

    const removeByProduct = async (productId) => {
        try {
            await wishlistAPI.removeByProduct(productId);
            await fetchWishlist();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.error || 'Failed to remove item' };
        }
    };

    const clear = async () => {
        try {
            await wishlistAPI.clear();
            setItems([]);
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.error || 'Failed to clear wishlist' };
        }
    };

    const isWishlisted = (productId) => items.some((i) => i.product_id === productId);

    const getWishlistCount = () => items.length;

    const value = {
        items,
        loading,
        fetchWishlist,
        add,
        remove,
        removeByProduct,
        clear,
        isWishlisted,
        getWishlistCount,
    };

    return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

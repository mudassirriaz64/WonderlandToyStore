import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminNotificationAPI } from '../services/api';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Check if user is admin
    const adminToken = localStorage.getItem('admin_token');
    setIsAdmin(!!adminToken);
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const adminUser = JSON.parse(localStorage.getItem('admin_user') || '{}');
      const response = await adminNotificationAPI.getAll({ user_id: adminUser.id });
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unread_count || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      fetchNotifications();
      // Poll every 10 seconds for real-time updates
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [isAdmin, fetchNotifications]);

  const markAsRead = useCallback(async (notificationId) => {
    try {
      await adminNotificationAPI.markAsRead(notificationId);
      setNotifications(prev => prev.map(n => 
        n.id === notificationId ? { ...n, is_read: true } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      const adminUser = JSON.parse(localStorage.getItem('admin_user') || '{}');
      await adminNotificationAPI.markAllAsRead(adminUser.id);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};


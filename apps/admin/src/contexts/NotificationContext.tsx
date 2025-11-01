/**
 * Notification Context Provider
 * 
 * Manages WebSocket connection for real-time notifications and provides
 * notification state management across the application.
 */
import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { env } from '@/config/env';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'approval_request' | 'task_assigned';
  title: string;
  message: string;
  category?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  extra_data?: Record<string, any>;
  read: boolean;
  read_at?: string;
  created_at: string;
  updated_at: string;
}

// Polling-based notification system - no WebSocket needed

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isPolling: boolean;
  isLoading: boolean;
  error: string | null;
  lastChecked: Date | null;
  
  // Actions
  fetchNotifications: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  deleteAllRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

interface NotificationProviderProps {
  children: React.ReactNode;
  apiUrl?: string;
  token?: string | null;
  pollingInterval?: number; // milliseconds
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
  apiUrl = `${env.API_URL}/core/notifications`,  // No trailing slash to avoid double slashes
  token,
  pollingInterval = 60000 // 60 seconds (1 minute) - reduced from 10s for better performance
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isPolling, setIsPolling] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const previousNotificationIdsRef = useRef<Set<string>>(new Set());

  // Check for new notifications and show browser notification
  const checkForNewNotifications = useCallback((newNotifications: Notification[]) => {
    const newIds = new Set(newNotifications.map(n => n.id));
    const previousIds = previousNotificationIdsRef.current;
    
    // Find truly new notifications (not in previous set)
    const brandNewNotifications = newNotifications.filter(
      n => !previousIds.has(n.id) && !n.read
    );
    
    // Show browser notification for new notifications
    if (brandNewNotifications.length > 0 && Notification.permission === 'granted') {
      brandNewNotifications.forEach(notification => {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.ico',
          tag: notification.id,
        });
      });
    }
    
    // Update the set of known notification IDs
    previousNotificationIdsRef.current = newIds;
  }, []);

  // Fetch notifications from API
  const fetchNotifications = useCallback(async (silent = false) => {
    if (!token) return;

    if (!silent) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const response = await fetch(`${apiUrl}/?page=1&page_size=50`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      // Handle authentication errors - session expired
      if (response.status === 401 || response.status === 403) {
        console.log('[Polling] ⛔ Session expired - stopping notification polling');
        // Stop polling immediately
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
          setIsPolling(false);
        }
        // Clear notifications
        setNotifications([]);
        setUnreadCount(0);
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }

      const data = await response.json();
      const newNotifications = data.notifications || [];

      // Check for new notifications and show browser notification
      if (previousNotificationIdsRef.current.size > 0) {
        checkForNewNotifications(newNotifications);
      } else {
        // First load - just store the IDs
        previousNotificationIdsRef.current = new Set(newNotifications.map((n: Notification) => n.id));
      }

      setNotifications(newNotifications);
      setUnreadCount(data.unread_count || 0);
      setLastChecked(new Date());

      console.log(`[Polling] ✅ Fetched ${newNotifications.length} notifications, ${data.unread_count} unread`);
    } catch (err) {
      console.error('[Polling] ❌ Error fetching notifications:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch notifications');
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [apiUrl, token, checkForNewNotifications]);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    if (!token) return;

    try {
      const response = await fetch(`${apiUrl}/mark-read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          notification_ids: [notificationId],
          mark_all: false,
        }),
      });

      // Handle authentication errors
      if (response.status === 401 || response.status === 403) {
        console.log('[Notifications] ⛔ Session expired');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to mark as read');
      }

      // Update local state
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, read: true, read_at: new Date().toISOString() } : n
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  }, [apiUrl, token]);

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetch(`${apiUrl}/mark-read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mark_all: true,
        }),
      });

      // Handle authentication errors
      if (response.status === 401 || response.status === 403) {
        console.log('[Notifications] ⛔ Session expired');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to mark all as read');
      }

      // Update local state
      setNotifications(prev =>
        prev.map(n => ({ ...n, read: true, read_at: new Date().toISOString() }))
      );
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  }, [apiUrl, token]);

  // Delete notification
  const deleteNotification = useCallback(async (notificationId: string) => {
    if (!token) return;

    try {
      const response = await fetch(`${apiUrl}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          notification_ids: [notificationId],
        }),
      });

      // Handle authentication errors
      if (response.status === 401 || response.status === 403) {
        console.log('[Notifications] ⛔ Session expired');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to delete notification');
      }

      // Update local state
      const notification = notifications.find(n => n.id === notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  }, [apiUrl, token, notifications]);

  // Delete all read notifications
  const deleteAllRead = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetch(`${apiUrl}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          delete_all_read: true,
        }),
      });

      // Handle authentication errors
      if (response.status === 401 || response.status === 403) {
        console.log('[Notifications] ⛔ Session expired');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to delete read notifications');
      }

      // Update local state
      setNotifications(prev => prev.filter(n => !n.read));
    } catch (err) {
      console.error('Error deleting read notifications:', err);
    }
  }, [apiUrl, token]);

  // Start polling
  const startPolling = useCallback(() => {
    if (!token || pollingIntervalRef.current) {
      return;
    }
    
    console.log(`[Polling] 🔄 Starting notification polling (every ${pollingInterval/1000}s)`);
    setIsPolling(true);
    
    // Initial fetch
    fetchNotifications(true);
    
    // Set up polling interval
    pollingIntervalRef.current = setInterval(() => {
      fetchNotifications(true); // silent=true for background polling
    }, pollingInterval);
  }, [token, pollingInterval, fetchNotifications]);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      console.log('[Polling] ⏸️  Stopping notification polling');
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
      setIsPolling(false);
    }
  }, []);

  // Initialize polling
  useEffect(() => {
    if (token) {
      // Request notification permission
      if (Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
          console.log('[Polling] Browser notification permission:', permission);
        });
      }
      
      // Start polling
      startPolling();
    }
    
    return () => {
      // Cleanup on unmount
      stopPolling();
    };
  }, [token, startPolling, stopPolling]);

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    isPolling,
    isLoading,
    error,
    lastChecked,
    fetchNotifications: () => fetchNotifications(false),
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllRead,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};


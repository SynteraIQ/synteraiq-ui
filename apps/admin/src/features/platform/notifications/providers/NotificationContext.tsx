/**
 * Notification Context Provider
 *
 * Manages polling-based notification fetching and provides
 * notification state management across the application.
 */
import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { env } from '@/src/features/platform/common/config/env';
import * as authUtils from '@/src/features/platform/auth/utils/auth-utils';
import { createScopedLogger, nowMs } from '@/src/features/platform/common/utils/client-logger';

const log = createScopedLogger('notifications');

export interface AppNotification {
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
  notifications: AppNotification[];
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
  /** @deprecated Token is resolved from storage + refresh; prop ignored for fetches */
  token?: string | null;
  pollingInterval?: number; // milliseconds
}

/**
 * Ensures a bearer token for notification calls even when the access token is not yet
 * in storage on first paint (e.g. initAuth refresh still in flight).
 */
export type NotificationAuthPath = 'cached_access_token' | 'refresh_then_token' | 'no_token';

export interface NotificationFetchMeta {
  durationMs: number;
  authPath: NotificationAuthPath;
  retriedAfter401: boolean;
  httpStatus: number;
  method: string;
}

/** Exported for full-page inbox pagination (same auth + 401 retry as the bell). */
export async function fetchWithAuthRetry(
  url: string,
  init: RequestInit,
  operation: string
): Promise<{ response: Response; hadToken: boolean; meta: NotificationFetchMeta }> {
  const t0 = nowMs();
  const method = (init.method || 'GET').toUpperCase();
  let authPath: NotificationAuthPath = 'no_token';
  let retriedAfter401 = false;

  let token = authUtils.getAccessToken();
  if (token) {
    authPath = 'cached_access_token';
  } else {
    log.debug('auth.resolve', { operation, step: 'no_cached_token_calling_refresh' });
    const user = await authUtils.refreshAuth();
    token = user ? authUtils.getAccessToken() : null;
    authPath = token ? 'refresh_then_token' : 'no_token';
    log.debug('auth.resolve', { operation, step: 'after_refresh', authPath });
  }

  if (!token) {
    const durationMs = Math.round(nowMs() - t0);
    log.warn('fetch.skip_no_auth', { operation, method, durationMs, authPath });
    return {
      response: new Response(null, { status: 401 }),
      hadToken: false,
      meta: {
        durationMs,
        authPath,
        retriedAfter401: false,
        httpStatus: 401,
        method,
      },
    };
  }

  // Preserve body for 401 retry (some environments consume or mishandle reused init.body).
  const bodyForRequest =
    init.body !== undefined && init.body !== null
      ? typeof init.body === 'string'
        ? init.body
        : JSON.stringify(init.body)
      : undefined;

  const headers = new Headers(init.headers as HeadersInit);
  headers.set('Authorization', `Bearer ${token}`);
  if (bodyForRequest != null) {
    headers.set('Content-Type', headers.get('Content-Type') || 'application/json');
  }

  log.debug('fetch.request', { operation, method, authPath });
  let response = await fetch(url, { ...init, headers, body: bodyForRequest });

  if (response.status === 401) {
    log.warn('fetch.401_retry', { operation, method });
    retriedAfter401 = true;
    const user = await authUtils.refreshAuth();
    token = user ? authUtils.getAccessToken() : null;
    if (!token) {
      const durationMs = Math.round(nowMs() - t0);
      log.error('fetch.auth_failed_after_401', { operation, method, durationMs });
      return {
        response,
        hadToken: false,
        meta: {
          durationMs,
          authPath: 'no_token',
          retriedAfter401,
          httpStatus: response.status,
          method,
        },
      };
    }
    headers.set('Authorization', `Bearer ${token}`);
    response = await fetch(url, { ...init, headers, body: bodyForRequest });
    log.debug('fetch.after_401_retry', { operation, method, status: response.status });
  }

  const durationMs = Math.round(nowMs() - t0);
  return {
    response,
    hadToken: true,
    meta: {
      durationMs,
      authPath,
      retriedAfter401,
      httpStatus: response.status,
      method,
    },
  };
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
  apiUrl = `${env.API_URL}/core/notifications`,  // No trailing slash to avoid double slashes
  pollingInterval = 60000 // 60 seconds (1 minute) - reduced from 10s for better performance
}) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isPolling, setIsPolling] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const previousNotificationIdsRef = useRef<Set<string>>(new Set());

  // Check for new notifications and show browser notification
  const checkForNewNotifications = useCallback((newNotifications: AppNotification[]) => {
    const newIds = new Set(newNotifications.map(n => n.id));
    const previousIds = previousNotificationIdsRef.current;
    
    // Find truly new notifications (not in previous set)
    const brandNewNotifications = newNotifications.filter(
      n => !previousIds.has(n.id) && !n.read
    );
    
    // Show browser notification for new notifications (use window.Notification to avoid shadowing)
    if (brandNewNotifications.length > 0 && typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
      log.info('browser_notify.show', { count: brandNewNotifications.length, ids: brandNewNotifications.map((n) => n.id) });
      brandNewNotifications.forEach(appNotification => {
        new window.Notification(appNotification.title, {
          body: appNotification.message,
          icon: '/favicon.ico',
          tag: appNotification.id,
        });
      });
    }
    
    // Update the set of known notification IDs
    previousNotificationIdsRef.current = newIds;
  }, []);

  const notificationsBase = apiUrl.replace(/\/+$/, '');

  // Fetch notifications from API
  const fetchNotifications = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
    }
    setError(null);

    try {
      // FastAPI registers GET at /core/notifications/ (trailing slash); without it returns 404.
      const { response, hadToken, meta } = await fetchWithAuthRetry(
        `${notificationsBase}/?page=1&page_size=50`,
        { method: 'GET' },
        silent ? 'poll.list' : 'fetch.list'
      );

      // No token or refresh failed — do not spin forever
      if (!hadToken && (response.status === 401 || response.status === 403)) {
        log.debug('poll.skip_unauthenticated', {
          silent,
          authPath: meta.authPath,
          durationMs: meta.durationMs,
        });
        if (!silent) setIsLoading(false);
        return;
      }

      // Handle authentication errors - session expired
      if (response.status === 401 || response.status === 403) {
        log.warn('poll.stop_session_expired', {
          status: response.status,
          durationMs: meta.durationMs,
          retriedAfter401: meta.retriedAfter401,
        });
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
          setIsPolling(false);
        }
        setNotifications([]);
        setUnreadCount(0);
        return;
      }

      if (!response.ok) {
        const bodyPreview = await response
          .clone()
          .text()
          .then((t) => t.slice(0, 200))
          .catch(() => '');
        log.error('poll.http_error', {
          status: response.status,
          durationMs: meta.durationMs,
          bodyPreview: bodyPreview || undefined,
        });
        throw new Error(`Failed to fetch notifications (${response.status})`);
      }

      const data = await response.json();
      const newNotifications = data.notifications || [];
      const unread = data.unread_count ?? data.unreadCount ?? 0;

      if (silent) {
        log.debug('poll.success', {
          count: newNotifications.length,
          unread,
          durationMs: meta.durationMs,
          authPath: meta.authPath,
          retriedAfter401: meta.retriedAfter401,
        });
      } else {
        log.info('fetch.success', {
          count: newNotifications.length,
          unread,
          durationMs: meta.durationMs,
          authPath: meta.authPath,
          retriedAfter401: meta.retriedAfter401,
        });
      }

      // Check for new notifications and show browser notification
      if (previousNotificationIdsRef.current.size > 0) {
        checkForNewNotifications(newNotifications);
      } else {
        previousNotificationIdsRef.current = new Set(newNotifications.map((n: AppNotification) => n.id));
      }

      setNotifications(newNotifications);
      setUnreadCount(typeof unread === 'number' ? unread : 0);
      setLastChecked(new Date());
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log.error('poll.exception', { message, silent });
      setError(err instanceof Error ? err.message : 'Failed to fetch notifications');
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [notificationsBase, checkForNewNotifications]);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const { response, meta } = await fetchWithAuthRetry(
        `${notificationsBase}/mark-read`,
        {
          method: 'PATCH',
          body: JSON.stringify({ notification_ids: [notificationId] }),
        },
        'mark_read'
      );

      if (response.ok) {
        log.info('action.mark_read.ok', { notificationId, durationMs: meta.durationMs });
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notificationId ? { ...n, read: true, read_at: new Date().toISOString() } : n
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } else {
        log.warn('action.mark_read.failed', {
          notificationId,
          status: response.status,
          durationMs: meta.durationMs,
        });
      }
    } catch (err) {
      log.error('action.mark_read.exception', {
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }, [notificationsBase]);

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    try {
      const { response, meta } = await fetchWithAuthRetry(
        `${notificationsBase}/mark-read`,
        {
          method: 'PATCH',
          body: JSON.stringify({ mark_all: true }),
        },
        'mark_all_read'
      );

      if (response.ok) {
        log.info('action.mark_all_read.ok', { durationMs: meta.durationMs });
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, read: true, read_at: new Date().toISOString() }))
        );
        setUnreadCount(0);
      } else {
        log.warn('action.mark_all_read.failed', { status: response.status, durationMs: meta.durationMs });
      }
    } catch (err) {
      log.error('action.mark_all_read.exception', {
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }, [notificationsBase]);

  // Delete notification
  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      const { response, meta } = await fetchWithAuthRetry(
        `${notificationsBase}/`,
        {
          method: 'DELETE',
          body: JSON.stringify({ notification_ids: [notificationId] }),
        },
        'delete_one'
      );

      if (response.ok) {
        log.info('action.delete.ok', { notificationId, durationMs: meta.durationMs });
        let decrementUnread = false;
        setNotifications((prev) => {
          const removed = prev.find((n) => n.id === notificationId);
          decrementUnread = !!(removed && !removed.read);
          return prev.filter((n) => n.id !== notificationId);
        });
        if (decrementUnread) {
          setUnreadCount((c) => Math.max(0, c - 1));
        }
      } else {
        log.warn('action.delete.failed', {
          notificationId,
          status: response.status,
          durationMs: meta.durationMs,
        });
      }
    } catch (err) {
      log.error('action.delete.exception', {
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }, [notificationsBase]);

  // Delete all read notifications
  const deleteAllRead = useCallback(async () => {
    try {
      const { response, meta } = await fetchWithAuthRetry(
        `${notificationsBase}/`,
        {
          method: 'DELETE',
          body: JSON.stringify({ delete_all_read: true }),
        },
        'delete_all_read'
      );

      if (response.ok) {
        log.info('action.delete_all_read.ok', { durationMs: meta.durationMs });
        setNotifications((prev) => prev.filter((n) => !n.read));
      } else {
        log.warn('action.delete_all_read.failed', {
          status: response.status,
          durationMs: meta.durationMs,
        });
      }
    } catch (err) {
      log.error('action.delete_all_read.exception', {
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }, [notificationsBase]);

  // Start polling
  const startPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      return;
    }
    
    log.info('polling.start', {
      intervalSec: pollingInterval / 1000,
      apiBase: notificationsBase,
    });
    setIsPolling(true);
    
    // Initial fetch
    fetchNotifications(true);
    
    // Set up polling interval
    pollingIntervalRef.current = setInterval(() => {
      fetchNotifications(true); // silent=true for background polling
    }, pollingInterval);
  }, [pollingInterval, fetchNotifications, notificationsBase]);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      log.info('polling.stop', {});
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
      setIsPolling(false);
    }
  }, []);

  // Initialize polling (always on shell mount — token may arrive after refreshAuth)
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'default') {
      window.Notification.requestPermission();
    }
    startPolling();
    return () => {
      stopPolling();
    };
  }, [startPolling, stopPolling]);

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


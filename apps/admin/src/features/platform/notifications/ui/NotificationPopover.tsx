/**
 * Notification Popover Component
 * 
 * Shows list of recent notifications in a popover.
 */
import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { X, CheckCheck, Trash2 } from 'lucide-react';
import { useSlug } from '@/src/features/platform/common/providers/SlugContext';
import { useNotifications } from '@/src/features/platform/notifications/providers/NotificationContext';
import { NotificationItem } from './NotificationItem';

interface NotificationPopoverProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationPopover: React.FC<NotificationPopoverProps> = ({
  isOpen,
  onClose,
}) => {
  const slugCtx = useSlug();
  const viewAllHref = slugCtx ? slugCtx.getPath('notifications') : '/';

  const {
    notifications,
    unreadCount,
    isPolling,
    isLoading,
    error,
    lastChecked,
    markAllAsRead,
    deleteAllRead,
  } = useNotifications();

  const popoverRef = useRef<HTMLDivElement>(null);
  // Bell is in the TopBar left; default anchor left-0 so the panel extends rightward.
  const [position, setPosition] = React.useState<'left' | 'right'>('left');

  // Keep popover within viewport (bell on left: prefer left-0; flip to right-0 if it would overflow right)
  useEffect(() => {
    if (!isOpen || !popoverRef.current) return;

    const popoverWidth = 384; // w-96 = 384px
    const margin = 16;
    const viewportWidth = window.innerWidth;

    const id = requestAnimationFrame(() => {
      if (!popoverRef.current) return;
      const rect = popoverRef.current.getBoundingClientRect();
      // With left-0 anchor, panel spans [rect.left, rect.left + width]. If that exceeds the right edge, use right-0.
      if (rect.left + popoverWidth > viewportWidth - margin) {
        setPosition('right');
      } else {
        setPosition('left');
      }
    });
    return () => cancelAnimationFrame(id);
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const recentNotifications = notifications.slice(0, 10);

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />
      
      {/* Popover */}
      <div
        ref={popoverRef}
        className={`absolute ${position === 'right' ? 'right-0' : 'left-0'} mt-2 w-96 bg-white dark:bg-gray-900 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 z-50 max-h-[600px] flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Notifications
            </h3>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 text-xs font-medium text-white bg-blue-500 rounded-full">
                {unreadCount}
              </span>
            )}
            {isPolling && (
              <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-white bg-green-500 rounded-full">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                Live
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                title="Mark all as read"
              >
                <CheckCheck className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
            )}
            
            <button
              onClick={deleteAllRead}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              title="Clear read notifications"
            >
              <Trash2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
            
            <button
              onClick={onClose}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* Last checked indicator */}
        {lastChecked && (
          <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Last checked: {new Date(lastChecked).toLocaleTimeString()}
            </p>
          </div>
        )}

        {/* Connection Status */}
        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : recentNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <Bell className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No notifications yet
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                We'll notify you when something important happens
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {recentNotifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 10 && slugCtx && (
          <div className="p-3 border-t border-gray-200 dark:border-gray-700 text-center">
            <Link
              href={viewAllHref}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              onClick={onClose}
            >
              View all notifications
            </Link>
          </div>
        )}
      </div>
    </>
  );
};

const Bell: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className={className}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
    />
  </svg>
);


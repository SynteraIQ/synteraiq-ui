/**
 * Notification Item Component
 * 
 * Displays a single notification with actions.
 */
import React from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  X,
  Info,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  FileText
} from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import { useNotifications, type AppNotification } from '@/src/features/platform/notifications/providers/NotificationContext';

interface NotificationItemProps {
  notification: AppNotification;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({ notification }) => {
  const router = useRouter();
  const { markAsRead, deleteNotification } = useNotifications();

  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'approval_request':
        return <Clock className="w-5 h-5 text-blue-500" />;
      case 'task_assigned':
        return <FileText className="w-5 h-5 text-purple-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const getPriorityColor = () => {
    switch (notification.priority) {
      case 'urgent':
        return 'border-l-red-500';
      case 'high':
        return 'border-l-orange-500';
      case 'normal':
        return 'border-l-blue-500';
      case 'low':
        return 'border-l-gray-400';
      default:
        return 'border-l-gray-300';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleClick = () => {
    if (!notification.read) {
      markAsRead(notification.id);
    }

    // Navigate to relevant page if extra_data contains an action_url
    if (notification.extra_data?.action_url) {
      router.push(notification.extra_data.action_url);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void deleteNotification(notification.id);
  };

  const handleMarkRead = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!notification.read) {
      void markAsRead(notification.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`
        relative p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer
        border-l-4 ${getPriorityColor()}
        ${!notification.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}
      `}
    >
      <div className="flex gap-3">
        {/* Icon */}
        <div className="flex-shrink-0 mt-0.5">
          {getIcon()}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h4 className={`text-sm font-medium mb-1 ${!notification.read ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                {notification.title}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                {notification.message}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 flex-shrink-0">
              {!notification.read && (
                <button
                  type="button"
                  onClick={handleMarkRead}
                  className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  title="Mark as read"
                >
                  <Check className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </button>
              )}
              <button
                type="button"
                onClick={handleDelete}
                className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                title="Delete"
              >
                <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatTime(notification.created_at)}
            </span>

            {notification.category && (
              <>
                <span className="text-xs text-gray-400">•</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                  {notification.category}
                </span>
              </>
            )}

            {!notification.read && (
              <>
                <span className="text-xs text-gray-400">•</span>
                <span className="w-2 h-2 bg-blue-500 rounded-full" title="Unread" />
              </>
            )}
          </div>

          {/* Action Button */}
          {notification.extra_data?.action_url && (
            <Button
              variant="outline"
              className="h-7 text-xs mt-2"
              onClick={(e) => {
                e.stopPropagation();
                router.push(notification.extra_data!.action_url);
              }}
            >
              View Details
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};


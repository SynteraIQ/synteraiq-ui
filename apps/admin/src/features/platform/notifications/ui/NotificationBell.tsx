/**
 * Notification Bell Component
 * 
 * Shows notification icon with unread count badge.
 * Opens notification popover when clicked.
 */
import React, { useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { useNotifications } from '@/src/features/platform/notifications/providers/NotificationContext';
import { NotificationPopover } from './NotificationPopover';

interface NotificationBellProps {
  className?: string;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ className = '' }) => {
  const { unreadCount } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors ${className}`}
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-purple-600 dark:text-purple-400" />

        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-gradient-to-r from-pink-500 to-rose-500 rounded-full shadow-lg animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <NotificationPopover
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          anchorRef={buttonRef}
        />
      )}
    </div>
  );
};


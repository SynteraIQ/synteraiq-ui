'use client';

import React from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import { cn } from '@/lib/utils';

interface AIChatComponentProps {
  title?: string;
  notificationCount?: number;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  buttonClassName?: string;
  popupClassName?: string;
  headerClassName?: string;
}

export default function AIChatComponent({
  title = "AI Assistant",
  notificationCount = 0,
  children,
  isOpen,
  onToggle,
  onClose,
  buttonClassName,
  popupClassName,
  headerClassName
}: AIChatComponentProps) {

  return (
    <>
      {/* Floating Chat Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="relative">
          <Button
            onClick={onToggle}
            className={cn(
              "w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110",
              buttonClassName
            )}
            size="icon"
          >
            <MessageCircle className="w-6 h-6 text-white" />
          </Button>
          
          {/* Notification Badge */}
          {notificationCount > 0 && (
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-md">
              {notificationCount > 99 ? '99+' : notificationCount}
            </div>
          )}
        </div>
      </div>

      {/* Chat Popup */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-20 z-40"
            onClick={onClose}
          />
          
          {/* Popup Container */}
          <div className="fixed bottom-24 right-6 z-50">
            <div className={cn(
              "w-96 h-96 bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden",
              popupClassName
            )}>
              {/* Header */}
              <div className={cn(
                "bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 flex items-center justify-between",
                headerClassName
              )}>
                <h3 className="font-semibold text-lg">{title}</h3>
                <Button
                  onClick={onClose}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20 hover:text-white p-1 h-8 w-8"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              {/* Content Area */}
              <div className="flex-1 overflow-hidden h-[calc(100%-60px)]">
                {children}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
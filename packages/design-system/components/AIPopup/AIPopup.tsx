'use client';

import React from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Button } from '../Button/Button';
import { cn } from '@synteraiq/utils';
import AIMessages from './AIMessages';
import AIBottom from './AIBottom';
import { useAIChat } from './useAIChat';

export interface AIPopupProps {
  title?: string;
  notificationCount?: number;
  children?: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  buttonClassName?: string;
  popupClassName?: string;
  headerClassName?: string;
  apiUrl?: string;
  sessionId?: string;
  enableChat?: boolean;
}

export default function AIPopup({
  title = "AI Assistant",
  notificationCount = 0,
  children,
  isOpen,
  onToggle,
  onClose,
  buttonClassName,
  popupClassName,
  headerClassName,
  apiUrl,
  sessionId,
  enableChat = true
}: AIPopupProps) {
  const [showChat, setShowChat] = React.useState(false);
  const { messages, isLoading, sendMessage } = useAIChat({ 
    apiUrl, 
    sessionId 
  });

  const handleSendMessage = async (message: string) => {
    if (!showChat) {
      setShowChat(true);
    }
    await sendMessage(message);
  };

  const handleGoBack = () => {
    setShowChat(false);
  };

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
            <MessageCircle 
              className={cn(
                "w-6 h-6 text-white transition-transform duration-300",
                isOpen ? "rotate-180 scale-110" : "rotate-0 scale-100"
              )} 
            />
          </Button>
          
          {/* Notification Badge */}
          {notificationCount > 0 && (
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-md animate-bounce">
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
            className="fixed inset-0 bg-black bg-opacity-20 z-40 animate-in fade-in duration-200"
            onClick={onClose}
          />
          
          {/* Popup Container */}
          <div className="fixed bottom-24 right-6 z-50">
            <div className={cn(
              "w-96 min-h-0 max-h-[80vh] bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col animate-in slide-in-from-bottom-4 fade-in duration-300",
              popupClassName
            )}>
              {/* Header */}
              <div className={cn(
                "bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-3 flex items-center justify-between flex-shrink-0",
                headerClassName
              )}>
                <h3 className="font-semibold text-lg">{title}</h3>
                <Button
                  onClick={onClose}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20 hover:text-white p-1 h-8 w-8 transition-all duration-200 hover:rotate-90"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              {/* Content Area */}
              <div className="flex-1 overflow-y-auto min-h-0 flex flex-col">
                {enableChat && showChat ? (
                  <>
                    <AIMessages 
                      messages={messages} 
                      isLoading={isLoading}
                      className="flex-1"
                      buttonClassName={buttonClassName}
                    />
                    <AIBottom 
                      onSendMessage={handleSendMessage}
                      onGoBack={handleGoBack}
                      isLoading={isLoading}
                      showBackButton={!!children}
                      buttonClassName={buttonClassName}
                    />
                  </>
                ) : enableChat && !showChat ? (
                  <>
                    <div className="flex-1 overflow-y-auto">
                      {children}
                    </div>
                    <AIBottom 
                      onSendMessage={handleSendMessage}
                      isLoading={isLoading}
                      showBackButton={false}
                      buttonClassName={buttonClassName}
                    />
                  </>
                ) : (
                  <div className="flex-1 overflow-y-auto">
                    {children}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
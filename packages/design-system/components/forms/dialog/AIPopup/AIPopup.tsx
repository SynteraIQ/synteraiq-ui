'use client';

import { MessageCircle, X } from 'lucide-react';
import React from 'react';
import { cn } from "../../../../utils";
import { isScreenSmallForDialog } from './AIPopupWrapper';
import { Chat } from '../../../ai/ai-chat/Chat';

export interface MessageSuggestion {
  title: string;
  message: string;
  mockResponse?: string;
}

export interface AIPopupProps {
  title?: string;
  children?: React.ReactNode;
  popupClassName?: string;
  headerClassName?: string;
  enableChat?: boolean;
  messageSuggestions?: MessageSuggestion[]
  isOpen?: boolean;
  
}

export function AIPopup({
  title = "AI Assistant",
  children,
  popupClassName,
  headerClassName,
  isOpen: isOpenProp,
  
  enableChat = true,
  messageSuggestions = []
}: AIPopupProps) {
  

  const [isOpen, setIsOpen] = React.useState(isOpenProp);
  // if the screen is small or we set it should be floating
  const showFloatingButton = isScreenSmallForDialog();

  return (
    <></>
  )

  return (
    <>
      {/* Floating Button - Only show when width < 1500px and popup is closed */}
      {showFloatingButton && !isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={cn("fixed right-12 bottom-12 z-50 w-14 h-14 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center hover:scale-110 animate-in fade-in slide-in-from-bottom-4", headerClassName)}
          aria-label="Open AI Assistant"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {/* Popup Container - Show based on screen size and open state */}
      {(showFloatingButton ? isOpen : true) && (
        <div className={cn("fixed right-12 z-50 bottom-12")}>
          <div className={cn(
            "w-[380px] min-h-0 max-h-[90vh] bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col animate-in slide-in-from-bottom-4 fade-in duration-300",
            popupClassName
          )}>
            {/* Header */}
            <div className={cn(
              "bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-3 flex items-center justify-between flex-shrink-0",
              headerClassName
            )}>
              <h3 className="font-semibold text-lg">{title}</h3>
              {showFloatingButton && (
                <button
                  onClick={() => setIsOpen(false)}
                  className={cn("text-white/90 hover:text-white transition-colors p-1 rounded hover:bg-white/20")}
                  aria-label="Close AI Assistant"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Content Area */}
            <Chat />
          </div>
        </div>
      )}
    </>
  );
}
'use client';

import { MessageCircle, X } from 'lucide-react';
import React from 'react';
import { cn } from "../../../utils";
import { Button } from '../../ui';
import { AIBottom } from './AIBottom';
import { AIMessages } from './AIMessages';
import { useAIPopup } from './AIPopupProvider';
import { isScreenSmallForDialog } from './AIPopupWrapper';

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
}

function AIPopupComponent({
  title = "AI Assistant",
  children,
  popupClassName,
  headerClassName,
  enableChat = true,
  messageSuggestions = []
}: AIPopupProps) {
  const {
    showChat,
    isFloating,
    isOpen,
    messages,
    isLoading,
    sendMessage,
    goBack: handleGoBack,
    appendMessage,
    setIsOpen,
    setIsLoading
  } = useAIPopup();

  // if the screen is small or we set it should be floating
  const showFloatingButton = isScreenSmallForDialog() || isFloating;

  function handleClickSuggestedMessage(suggestion: MessageSuggestion): void {

    if (suggestion.mockResponse) {
      appendMessage(suggestion.message, "user")
      setIsLoading(true)
      setTimeout(() => {
        setIsLoading(false)
        appendMessage(suggestion.mockResponse as string)
      }, 500)
    } else {
      sendMessage(suggestion.message)
    }
  }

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
            <div className="flex-1 overflow-y-auto min-h-0 flex flex-col">
              {enableChat && showChat ? (
                <>
                  <AIMessages
                    messages={messages}
                    isLoading={isLoading}
                    className="flex-1"
                    buttonClassName={headerClassName}
                  />
                  <AIBottom
                    onSendMessage={sendMessage}
                    onGoBack={handleGoBack}
                    isLoading={isLoading}
                    showBackButton={!!children}
                    buttonClassName={headerClassName}
                  />
                </>
              ) : enableChat && !showChat ? (
                <>
                  <div className="p-4 flex-1 overflow-y-auto">
                    {children}
                  </div>
                  {messageSuggestions.length > 0 && (
                    <div className="p-4 border-t border-gray-200 bg-gray-50">
                      <h6 className="text-xs font-semibold text-gray-700 mb-2">
                        Suggested Messages
                      </h6>
                      <div className="grid grid-cols-2 gap-2">
                        {messageSuggestions.map((suggestion, index) => (
                          <Button
                            key={index}
                            size={'xs'}
                            onClick={() => handleClickSuggestedMessage(suggestion)}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-gray-700 bg-white hover:bg-gray-100 rounded-full transition-colors border border-gray-200 shadow-sm"
                          >
                            {suggestion.title}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                  <AIBottom
                    onSendMessage={sendMessage}
                    isLoading={isLoading}
                    showBackButton={false}
                    buttonClassName={headerClassName}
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
      )}
    </>
  );
}

export function AIPopup(props: AIPopupProps) {
  return (

    <AIPopupComponent {...props} />

  );
}
'use client';

import { Bot, User } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import { cn } from '../../../utils/cn';
import { MarkdownRenderer } from '../../';
import { useIqPanel } from './IqPanelProvider';

export interface IQPanelMessage {
  id: string;
  text?: string;
  component?: React.ReactNode;
  sender: 'user' | 'bot';
  timestamp: string;
}

export interface IQPanelChatMessagesProps {
  className?: string;
}

export const IQPanelChatMessages: React.FC<IQPanelChatMessagesProps> = ({
  className
}) => {
  const { chatMessages } = useIqPanel();
  const isLoading = false; // TODO: Add loading state to context if needed
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to latest
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);


  return (
    <div className={cn("flex flex-col w-full h-full", className)}>
      {/* Messages Container with improved scrolling */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 max-h-full">
        {/* Loading skeleton */}
        {isLoading && chatMessages.length === 0 && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-[80%]">
              <div className="flex-shrink-0 w-10 h-10 bg-muted rounded-full flex items-center justify-center animate-pulse">
                <Bot className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="bg-card border rounded-lg p-4 shadow-sm animate-pulse">
                <div className="h-3 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {chatMessages.length === 0 && !isLoading && (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Bot className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">Start a conversation...</p>
            </div>
          </div>
        )}

        {/* Messages */}
        {chatMessages.length > 0 && (
          <div className="space-y-6 pb-4">
            {chatMessages.map((message, index) => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-3 animate-slide-in",
                  message.sender === 'user' ? "justify-end" : "justify-start"
                )}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {message.sender === 'bot' && (
                  <div className="flex-shrink-0 w-10 h-10 bg-accent rounded-full flex items-center justify-center shadow-sm">
                    <Bot className="w-5 h-5 text-accent-foreground" />
                  </div>
                )}

                <div
                  className={cn(
                    "relative max-w-[80%] group",
                    message.sender === 'user' ? "order-first" : ""
                  )}
                >
                  <div
                    className={cn(
                      "rounded-lg px-4 py-3 transition-all duration-200",
                      message.sender === 'user'
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "bg-card border shadow-sm hover:shadow-md"
                    )}
                  >
                    {message.text && (
                      <div className="text-sm leading-relaxed break-words">
                        <MarkdownRenderer 
                          markdown={message.text} 
                          className="text-sm"
                        />
                      </div>
                    )}
                    {message.component && (
                      <div className={cn(
                        "mt-3",
                        !message.text && "mt-0"
                      )}>
                        {message.component}
                      </div>
                    )}
                  </div>

                  {/* Timestamp on hover */}
                  <div className={cn(
                    "text-xs text-muted-foreground mt-1 opacity-0 group-hover:opacity-100 transition-opacity",
                    message.sender === 'user' ? "text-right" : "text-left"
                  )}>
                    {new Date(message.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>

                {message.sender === 'user' && (
                  <div className="flex-shrink-0 w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-md">
                    <User className="w-5 h-5 text-primary-foreground" />
                  </div>
                )}
              </div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex gap-3 justify-start animate-slide-in">
                <div className="flex-shrink-0 w-10 h-10 bg-accent rounded-full flex items-center justify-center shadow-sm">
                  <Bot className="w-5 h-5 text-accent-foreground" />
                </div>
                <div className="bg-card border rounded-lg px-4 py-3 shadow-sm">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Scroll anchor */}
        <div ref={scrollRef} />
      </div>
    </div>
  );
};

export default IQPanelChatMessages;
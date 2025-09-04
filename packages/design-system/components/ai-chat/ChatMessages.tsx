'use client';

import React from 'react';
import { cn } from "../../utils";
import { Bot, User } from 'lucide-react';
import { ChatAgent, Message } from './chat.types';
import { MarkdownRenderer } from '../MarkdownRenderer';

export interface ChatMessagesProps {
  selectedAgent: ChatAgent | undefined;
  messages: Message[];
  isLoading?: boolean;
  className?: string;
}

export function ChatMessages({

  messages,
  isLoading = false,
  className,
}: ChatMessagesProps) {
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  React.useEffect(() => {

    // If the last message is a component, don't scroll
    if (messages.length > 0 && !!messages[messages.length - 1].component) {
      return;
    }

    scrollToBottom();
  }, [messages]);

  return (
    <div className={cn(
      "h-full flex flex-col",
      className
    )}>
      <div className="flex-1 overflow-y-auto py-8">
        <div className="max-w-2xl mx-auto px-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-3",
                message.sender === 'user' ? "justify-end" : "justify-start"
              )}
            >
              {message.sender === 'bot' && (
                <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4 text-gray-600" />
                </div>
              )}

              <div
                className={cn(
                  "relative max-w-[80%]",
                  message.sender === 'user' ? "" : ""
                )}
              >
                <div
                  className={cn(
                    "rounded-lg px-3 py-2",
                    message.sender === 'user'
                      ? "bg-gray-100 text-gray-900"
                      : "text-gray-900"
                  )}
                >
                  {message.text && (
                    <div className="text-sm leading-relaxed break-words">
                      {message.sender === 'bot' ? (
                        <MarkdownRenderer 
                          markdown={message.text} 
                          className="text-sm"
                        />
                      ) : (
                        <p className="whitespace-pre-wrap">{message.text}</p>
                      )}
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
              </div>

              {message.sender === 'user' && (
                <div className="flex-shrink-0 w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          ))}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4 text-gray-600" />
                </div>
                <div className="px-3 py-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
        </div>
      </div>
      <div ref={messagesEndRef} />
    </div>
  );
}
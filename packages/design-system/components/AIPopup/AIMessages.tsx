'use client';

import React from 'react';
import { cn } from '@synteraiq/utils';
import { Bot, User } from 'lucide-react';

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
}

export interface AIMessagesProps {
  messages: Message[];
  isLoading?: boolean;
  className?: string;
  buttonClassName?: string;
}

export default function AIMessages({ 
  messages, 
  isLoading = false,
  className,
  buttonClassName 
}: AIMessagesProps) {
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className={cn("flex-1 overflow-y-auto p-4 space-y-4", className)}>
      {messages.length === 0 && !isLoading ? (
        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
          <Bot className={cn("w-12 h-12 mb-3 text-purple-400", buttonClassName)} />
          <p className="text-lg font-medium mb-1">AI Assistant</p>
          <p className="text-sm">How can I help you today?</p>
        </div>
      ) : (
        <>
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-3 max-w-full",
                message.sender === 'user' ? "justify-end" : "justify-start"
              )}
            >
              {message.sender === 'bot' && (
                <div className={cn("flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center", buttonClassName)}>
                  <Bot className={cn("w-4 h-4 text-purple-600", buttonClassName)} />
                </div>
              )}
              
              <div
                className={cn(
                  "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                  message.sender === 'user'
                    ? cn("bg-purple-600 text-white rounded-br-sm", buttonClassName)
                    : "bg-gray-100 text-gray-900 rounded-bl-sm"
                )}
              >
                <p className="whitespace-pre-wrap break-words">{message.text}</p>
                <p className={cn(
                  "text-xs mt-1 opacity-70",
                  message.sender === 'user' ? "text-purple-100" : "text-gray-500"
                )}>
                  {new Date(message.timestamp).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>

              {message.sender === 'user' && (
                <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-gray-600" />
                </div>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className={cn("flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center", buttonClassName)}>
                <Bot className={cn("w-4 h-4 text-purple-600", buttonClassName)} />
              </div>
              <div className="bg-gray-100 rounded-lg rounded-bl-sm px-3 py-2 max-w-[80%]">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
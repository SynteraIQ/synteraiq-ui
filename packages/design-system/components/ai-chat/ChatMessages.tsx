'use client';

import React from 'react';
import { cn } from "../../utils";
import { Bot, User } from 'lucide-react';
import { ChatAgent, Message, SuggestedTopic } from './chat.types';

export interface ChatMessagesProps {
  agent: ChatAgent;
  messages: Message[];
  isLoading?: boolean;
  className?: string;
  appendMockMessage: (message: string | React.ReactNode, role?: 'user' | 'bot') => void;
  setIsLoading: (loading: boolean) => void;
}

export function ChatMessages({ 
  agent,
  messages, 
  isLoading = false,
  className,
  appendMockMessage,
  setIsLoading,
}: ChatMessagesProps) {
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  React.useEffect(() => {

    // If the last message is a component, don't scroll
    if(messages.length > 0 && !!messages[messages.length - 1].component) {
      return;
    }
    
    scrollToBottom();
  }, [messages]);

  return (
    <div className={cn(
      "p-6 h-full",
      messages.length === 0 && !isLoading ? "flex justify-center items-center text-center" : "space-y-6",
      className
    )}>
      {messages.length === 0 && !isLoading ? (
          <h1 className="text-5xl font-medium text-muted-foreground">Hello,</h1>
      ) : (
        <>
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-4",
                message.sender === 'user' ? "justify-end" : "justify-start"
              )}
            >
              {message.sender === 'bot' && (
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center shadow-sm">
                  <Bot className="w-5 h-5 text-primary" />
                </div>
              )}
              
              <div
                className={cn(
                  "relative max-w-[70%] group",
                  message.sender === 'user' ? "ml-12" : "mr-12"
                )}
              >
                <div
                  className={cn(
                    "rounded-2xl px-4 py-3 shadow-sm",
                    message.sender === 'user'
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border"
                  )}
                >
                  {message.text && (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                      {message.text}
                    </p>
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
                <p className={cn(
                  "text-xs mt-2 transition-opacity opacity-0 group-hover:opacity-100",
                  message.sender === 'user' ? "text-right text-muted-foreground" : "text-left text-muted-foreground"
                )}>
                  {new Date(message.timestamp).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>

              {message.sender === 'user' && (
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-muted to-muted/80 rounded-full flex items-center justify-center shadow-sm">
                  <User className="w-5 h-5 text-foreground" />
                </div>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-4 justify-start">
              <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center shadow-sm">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div className="bg-card border border-border rounded-2xl px-4 py-3 shadow-sm">
                <div className="flex space-x-1.5">
                  <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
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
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

  const handleSuggestedTopicClick = async (topic: SuggestedTopic) => {
   if(topic.mockResponse){
    appendMockMessage(topic.title, 'user');
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
    appendMockMessage(topic.mockResponse);
   }

   if(topic.onClick){
    topic.onClick();
   }
  };

  React.useEffect(() => {

    // If the last message is a component, don't scroll
    if(messages.length > 0 && !!messages[messages.length - 1].component) {
      return;
    }
    
    scrollToBottom();
  }, [messages]);

  return (
    <div className={cn("space-y-4 px-4 py-5", className)}>
      {messages.length === 0 && !isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center text-muted-foreground">
          <Bot className={cn("w-12 h-12 mb-3 text-purple-400")} />
          <p className="text-lg font-medium mb-1">{agent.name}</p>
          <p className="text-sm mb-6">{agent.welcomeMessage}</p>
          
          {agent.suggestedTopics && agent.suggestedTopics.length > 0 && (
            <div className="w-full max-w-2xl space-y-2 px-4">
              <p className="text-xs text-gray-500 mb-3">Suggested topics:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {agent.suggestedTopics.map((topic, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      handleSuggestedTopicClick(topic);
                    }}
                    className="flex items-start gap-3 p-3 text-left rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-colors"
                  >
                    {topic.icon && (
                      <div className="flex-shrink-0 mt-0.5">
                        {topic.icon}
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{topic.title}</p>
                      {topic.description && (
                        <p className="text-xs text-gray-500 mt-1">{topic.description}</p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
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
                <div className={cn("flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center")}>
                  <Bot className={cn("w-4 h-4 text-purple-600")} />
                </div>
              )}
              
              <div
                className={cn(
                  "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                  message.sender === 'user'
                    ? "bg-purple-600 text-white rounded-br-sm"
                    : "bg-gray-100 text-gray-900 rounded-bl-sm"
                )}
              >
                <p className="whitespace-pre-wrap break-words">{message.text}</p>
                {message.component && message.component}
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
              <div className={cn("flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center")}>
                <Bot className={cn("w-4 h-4 text-purple-600")} />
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
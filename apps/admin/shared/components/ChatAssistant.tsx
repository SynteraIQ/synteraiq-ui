'use client';

import React, { useState, useCallback } from 'react';
import { AIMessages, AIBottom, Message } from "@synteraiq/design-system";
import { cn } from "@synteraiq/design-system";

interface ChatAssistantProps {
  apiUrl?: string;
  placeholder?: string;
  className?: string;
  buttonClassName?: string;
  gradient?: string;
  useMockData?: boolean;
  mockResponses?: { [key: string]: string };
}

export default function ChatAssistant({
  apiUrl = '/api/chat/message',
  placeholder = "Type your message...",
  className,
  buttonClassName,
  gradient = "from-purple-500 to-purple-600",
  useMockData = false,
  mockResponses = {}
}: ChatAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const generateMockResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Check for custom mock responses first
    for (const [key, response] of Object.entries(mockResponses)) {
      if (lowerMessage.includes(key.toLowerCase())) {
        return response;
      }
    }
    
    // Default mock responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return "Hello! I'm here to help you understand your analytics data. What would you like to know about?";
    }
    
    return "I understand you're asking about analytics. In a production environment, I would analyze your data and provide insights. For now, this is a mock response.";
  };

  const sendMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text: messageText,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    if (useMockData) {
      // Simulate API delay
      setTimeout(() => {
        const botResponse: Message = {
          id: `bot-${Date.now()}`,
          text: generateMockResponse(messageText),
          sender: 'bot',
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, botResponse]);
        setIsLoading(false);
      }, 1000);
    } else {
      // Use real API (from useAIChat hook)
      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: messageText,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const botMessage: Message = {
          id: data.response.id,
          text: data.response.text,
          sender: 'bot',
          timestamp: data.response.timestamp
        };

        setMessages(prev => [...prev, botMessage]);
      } catch (err) {
        console.error('Failed to send message:', err);
        const errorBotMessage: Message = {
          id: `error-${Date.now()}`,
          text: "I'm sorry, I'm having trouble processing your request right now. Please try again later.",
          sender: 'bot',
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, errorBotMessage]);
      } finally {
        setIsLoading(false);
      }
    }
  }, [apiUrl, useMockData, mockResponses]);

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <AIMessages 
        messages={messages} 
        isLoading={isLoading}
        className="flex-1"
        buttonClassName={buttonClassName}
      />
      <AIBottom 
        onSendMessage={sendMessage}
        isLoading={isLoading}
        placeholder={placeholder}
        buttonClassName={buttonClassName}
      />
    </div>
  );
}
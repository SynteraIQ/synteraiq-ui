'use client';

/*
  This is a internal hook that is used by the provider
  It is not intended to be used directly by the user, instead use the ChatProvider
*/

import { useState, useCallback } from 'react';
import { ChatAgent, Message } from './chat.types';
import { Bot, Sparkle } from 'lucide-react';



export interface ChatResponse {
  success: boolean;
  response: {
    id: string;
    text: string;
    sender: 'bot';
    timestamp: string;
    session_id: string;
  };
  session_id: string;
}

export interface UseAIChatOptions {
  apiUrl?: string;
  sessionId?: string;
}

export const DEFAULT_AGENT: ChatAgent = {
  mode: 'general',
  name: "General",
  welcomeMessage: "How can I help you today?",
  description: "General Chat Assistant",
  styling: {
    icon: <Sparkle className="w-6 h-6" />,
  },
  suggestedTopics: [
      {
          title: "General",
          description: "General questions",
          icon: <Bot className="w-6 h-6" />,
          onClick: () => {},
          href: ""
      }
  ],
  oneTapActions: [
      {
          title: "Say Hi",
          onClick: () => {},
      }
  ]
}

export function useHandleAIChat(options: UseAIChatOptions = {}) {
  const { apiUrl = '/chat/message', sessionId: initialSessionId } = options;

  const [selectedAgent, setSelectedAgent] = useState<ChatAgent>(DEFAULT_AGENT);
  const [isOpen, setIsOpen] = useState(true);
  const [isFloating, setIsFloating] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(initialSessionId);
  const [error, setError] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);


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
    setError(null);

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageText,
          session_id: sessionId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ChatResponse = await response.json();

      if (!data.success) {
        throw new Error('API returned unsuccessful response');
      }

      const botMessage: Message = {
        id: data.response.id,
        text: data.response.text,
        sender: 'bot',
        timestamp: data.response.timestamp
      };

      setMessages(prev => [...prev, botMessage]);
      setSessionId(data.session_id);

    } catch (err) {
      console.error('Failed to send message:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);

      const errorBotMessage: Message = {
        id: `error-${Date.now()}`,
        text: `I'm sorry, I'm having trouble processing your request right now. Error: ${errorMessage}. Please try again or contact support if the issue persists.`,
        sender: 'bot',
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, errorBotMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl, sessionId]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setSessionId(undefined);
    setError(null);
  }, []);

  const resetSession = useCallback(() => {
    clearMessages();
    setSessionId(undefined);
  }, [clearMessages]);

  const appendMessage = useCallback((text: string, role: 'user' | 'bot' = 'bot') => {
    const message: Message = {
      id: `${role}-${Date.now()}`,
      text,
      sender: role,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, message]);
    setShowChat(true);
  }, []);

  return {
    selectedAgent,
    messages,
    isLoading,
    error,
    sessionId,
    showChat,
    isOpen,
    isFloating,
    sendMessage,
    clearMessages,
    resetSession,
    appendMessage,
    setShowChat,
    setIsOpen,
    setIsLoading,
    setIsFloating,
    setSelectedAgent,
  };
}
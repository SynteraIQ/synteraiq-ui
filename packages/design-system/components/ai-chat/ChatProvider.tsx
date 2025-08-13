'use client';

import React, { createContext, useCallback, useContext } from 'react';
import { useHandleAIChat } from './_useHandleAiChat';
import { ChatAgent, Message } from './chat.types';

interface ChatContextType {
  // State
  selectedAgent: ChatAgent;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  sessionId: string | undefined;
  showChat: boolean;
  isOpen: boolean,
  isFloating: boolean

  // Actions
  sendMessage: (message: string) => Promise<void>;
  goBack: () => void;
  clearMessages: () => void;
  resetSession: () => void;
  appendMessage: (message: string | React.ReactNode, role?: 'user' | 'bot', withTimeout?: boolean) => Promise<void>;
  setShowChat: (show: boolean) => void;
  setIsOpen: (show: boolean) => void;
  setIsFloating: (floating: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setSelectedAgent: (selectedAgent: ChatAgent) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {

  const {
    selectedAgent,
    showChat,
    messages,
    isLoading,
    error,
    sessionId,
    isOpen,
    isFloating,
    sendMessage: sendChatMessage,
    clearMessages,
    resetSession,
    appendMessage,
    setShowChat,
    setIsOpen,
    setIsFloating,
    setIsLoading,
    setSelectedAgent,
  } = useHandleAIChat();


  const sendMessage = useCallback(async (message: string) => {
    if (!showChat) {
      setShowChat(true);
    }
    await sendChatMessage(message);
  }, [showChat, sendChatMessage]);

  const goBack = useCallback(() => {
    setShowChat(false);
  }, []);

  const value: ChatContextType = {
    selectedAgent,
    showChat,
    messages,
    isLoading,
    error,
    sessionId,
    isOpen,
    isFloating,

    setSelectedAgent,
    appendMessage,
    sendMessage,
    goBack,
    clearMessages,
    resetSession,
    setShowChat,
    setIsOpen,
    setIsFloating,
    setIsLoading,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatProvider() {
  const context = useContext(ChatContext);
  if (!context) {
    console.error('useChatProvider must be used within an ChatProvider');
    throw new Error('useChatProvider must be used within an ChatProvider');
  }
  return context;
}
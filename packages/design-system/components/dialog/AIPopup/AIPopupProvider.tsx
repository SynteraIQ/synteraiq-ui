'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import type { Message } from './useHandleAIChat';
import { useHandleAIChat } from './useHandleAIChat';

interface AIPopupContextType {
  // State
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
  appendMessage: (message: string, role?: 'user' | 'bot') => void;
  setShowChat: (show: boolean) => void;
  setIsOpen: (show: boolean) => void;
  setIsFloating: (floating: boolean) => void;
  setIsLoading: (loading: boolean) => void;
}

const AIPopupContext = createContext<AIPopupContextType | undefined>(undefined);

export function AIPopupProvider({ children }: { children: React.ReactNode }) {

  const {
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
    setIsLoading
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

  const value: AIPopupContextType = {
    showChat,
    messages,
    isLoading,
    error,
    sessionId,
    isOpen,
    isFloating,

    appendMessage,
    sendMessage,
    goBack,
    clearMessages,
    resetSession,
    setShowChat,
    setIsOpen,
    setIsFloating,
    setIsLoading
  };

  return (
    <AIPopupContext.Provider value={value}>
      {children}
    </AIPopupContext.Provider>
  );
}

export function useAIPopup() {
  const context = useContext(AIPopupContext);
  if (!context) {
    console.error('useAIPopup must be used within an AIPopupProvider');
    throw new Error('useAIPopup must be used within an AIPopupProvider');
  }
  return context;
}
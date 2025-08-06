'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import type { Message } from './useAIChat';
import { useAIChat } from './useAIChat';

interface AIPopupContextType {
  // State
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  sessionId: string | undefined;
  showChat: boolean;
  
  // Actions
  sendMessage: (message: string) => Promise<void>;
  goBack: () => void;
  clearMessages: () => void;
  resetSession: () => void;
  appendMessage: (message: string, role?: 'user' | 'bot') => void;
  setShowChat: (show: boolean) => void;
}

const AIPopupContext = createContext<AIPopupContextType | undefined>(undefined);

export function AIPopupProvider({ children }: { children: React.ReactNode }) {
  
  const {
    showChat,
    messages,
    isLoading,
    error,
    sessionId,
    sendMessage: sendChatMessage,
    clearMessages,
    resetSession,
    appendMessage,
    setShowChat,
  } = useAIChat();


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

    appendMessage,
    sendMessage,
    goBack,
    clearMessages,
    resetSession,
    setShowChat,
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
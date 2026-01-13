'use client';

import { useState, useEffect } from 'react';
import { LeftNav } from './LeftNav/LeftNav';
import { TopBar } from './TopBar';
import type { Conversation } from './ConversationHistory';

interface ChatLayoutProps {
  children: React.ReactNode;
}

export function ChatLayout({ children }: ChatLayoutProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | undefined>();
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);

  // Load conversations from localStorage (MVP - can be replaced with API later)
  useEffect(() => {
    const loadConversations = () => {
      try {
        const saved = localStorage.getItem('workspace-conversations');
        if (saved) {
          const parsed = JSON.parse(saved);
          setConversations(parsed);
        }
      } catch (error) {
        console.error('Failed to load conversations:', error);
      }
    };
    loadConversations();
  }, []);

  // Save conversations to localStorage
  const saveConversations = (convs: Conversation[]) => {
    try {
      localStorage.setItem('workspace-conversations', JSON.stringify(convs));
      setConversations(convs);
    } catch (error) {
      console.error('Failed to save conversations:', error);
    }
  };

  const handleNewChat = () => {
    setCurrentConversationId(undefined);
    // Clear current conversation state
  };

  const handleSelectConversation = (conversation: Conversation) => {
    setCurrentConversationId(conversation.id);
    // Load conversation messages (TODO: implement)
  };

  const handleDeleteConversation = (conversationId: string) => {
    const updated = conversations.filter(c => c.id !== conversationId);
    saveConversations(updated);
    if (currentConversationId === conversationId) {
      setCurrentConversationId(undefined);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <div className="w-64 border-r border-border/20 overflow-y-auto bg-sidebar">
          <LeftNav
            conversations={conversations}
            currentConversationId={currentConversationId}
            onSelectConversation={handleSelectConversation}
            onDeleteConversation={handleDeleteConversation}
            isLoadingConversations={isLoadingConversations}
          />
        </div>
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}


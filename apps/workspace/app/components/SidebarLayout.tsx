'use client';

import { LeftSidebar } from './LeftSidebar';
import type { Conversation } from './ConversationHistory';

interface SidebarLayoutProps {
  children: React.ReactNode;
  onNewChat: () => void;
  conversations: Conversation[];
  currentConversationId?: string;
  onSelectConversation: (conversation: Conversation) => void;
  onDeleteConversation: (conversationId: string) => void;
  isLoadingConversations?: boolean;
}

export function SidebarLayout({
  children,
  onNewChat,
  conversations,
  currentConversationId,
  onSelectConversation,
  onDeleteConversation,
  isLoadingConversations,
}: SidebarLayoutProps) {
  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <LeftSidebar
        onNewChat={onNewChat}
        conversations={conversations}
        currentConversationId={currentConversationId}
        onSelectConversation={onSelectConversation}
        onDeleteConversation={onDeleteConversation}
        isLoadingConversations={isLoadingConversations}
      />
      <main className="flex-1 overflow-hidden flex flex-col">
        {children}
      </main>
    </div>
  );
}


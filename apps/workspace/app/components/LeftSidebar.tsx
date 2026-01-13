'use client';

import { useState, useEffect } from 'react';
import { Sidebar, cn } from '@synteraiq/design-system';
import { NewChatButton } from './NewChatButton';
import { UserMenu } from './UserMenu';
import { ConversationHistory } from './ConversationHistory';
import type { Conversation } from './ConversationHistory';

interface LeftSidebarProps {
  onNewChat: () => void;
  conversations: Conversation[];
  currentConversationId?: string;
  onSelectConversation: (conversation: Conversation) => void;
  onDeleteConversation: (conversationId: string) => void;
  isLoadingConversations?: boolean;
}

const SIDEBAR_COLLAPSED_KEY = 'workspace-sidebar-collapsed';

export function LeftSidebar({
  onNewChat,
  conversations,
  currentConversationId,
  onSelectConversation,
  onDeleteConversation,
  isLoadingConversations = false,
}: LeftSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Load collapsed state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    if (saved !== null) {
      setIsCollapsed(JSON.parse(saved));
    }
  }, []);

  // Save collapsed state to localStorage
  const handleToggleCollapse = (collapsed: boolean) => {
    setIsCollapsed(collapsed);
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, JSON.stringify(collapsed));
  };

  return (
    <div className="relative">
      <Sidebar
        variant="dark"
        collapsed={isCollapsed}
        onCollapseChange={handleToggleCollapse}
        header={<NewChatButton onClick={onNewChat} collapsed={isCollapsed} />}
        footer={<UserMenu collapsed={isCollapsed} />}
        items={[]}
        className="relative"
      >
        {/* Custom content area for conversation history */}
        {!isCollapsed && (
          <div className="flex-1 overflow-hidden min-w-0">
            <ConversationHistory
              conversations={conversations}
              currentConversationId={currentConversationId}
              onSelectConversation={onSelectConversation}
              onDeleteConversation={onDeleteConversation}
              isLoading={isLoadingConversations}
              collapsed={isCollapsed}
            />
          </div>
        )}
      </Sidebar>
    </div>
  );
}


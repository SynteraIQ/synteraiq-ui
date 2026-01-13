'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar, Button, cn } from '@synteraiq/design-system';
import { useWorkspacePermissions } from '../hooks/useWorkspacePermissions';
import { useWorkspaceNavItems } from '../hooks/useWorkspaceNavItems';
import { NewChatButton } from './NewChatButton';
import { UserMenu } from './UserMenu';
import { ConversationHistory } from './ConversationHistory';
import type { Conversation } from './ConversationHistory';
import { MessageSquare, ChevronRight } from 'lucide-react';

interface WorkspaceLeftNavProps {
  onNewChat: () => void;
  conversations: Conversation[];
  currentConversationId?: string;
  onSelectConversation: (conversation: Conversation) => void;
  onDeleteConversation: (conversationId: string) => void;
  isLoadingConversations?: boolean;
}

const SIDEBAR_COLLAPSED_KEY = 'workspace-sidebar-collapsed';

export function WorkspaceLeftNav({
  onNewChat,
  conversations,
  currentConversationId,
  onSelectConversation,
  onDeleteConversation,
  isLoadingConversations = false,
}: WorkspaceLeftNavProps) {
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());

  const { hasPermissions, isLoading: isLoadingPermissions } = useWorkspacePermissions();
  const { navSections, isActive } = useWorkspaceNavItems({ hasPermissions });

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

  // Toggle section collapse
  const toggleSection = (sectionKey: string) => {
    setCollapsedSections(prev => {
      const next = new Set(prev);
      if (next.has(sectionKey)) {
        next.delete(sectionKey);
      } else {
        next.add(sectionKey);
      }
      return next;
    });
  };

  // Render navigation items
  const renderNavItems = () => {
    if (isLoadingPermissions) {
      return (
        <div className="px-2 py-4 text-center">
          <p className="text-xs text-gray-400">Loading...</p>
        </div>
      );
    }

    return (
      <div className="px-2 py-2 space-y-1">
        {navSections.map((section, sectionIndex) => {
          const sectionKey = section.heading?.toLowerCase().replace(/\s+/g, '-') || `section-${sectionIndex}`;
          const isSectionCollapsed = collapsedSections.has(sectionKey);
          const hasHeading = !!section.heading;

          return (
            <div key={sectionKey}>
              {/* Separator before section (except first) */}
              {sectionIndex > 0 && (
                <div className="my-1.5 border-t border-gray-700" />
              )}

              {/* Section Heading - Clickable if has heading */}
              {hasHeading && (
                <button
                  onClick={() => toggleSection(sectionKey)}
                  className="w-full px-2 py-1.5 mb-1 flex items-center gap-1.5 hover:bg-gray-800 rounded-lg transition-colors group"
                  aria-expanded={!isSectionCollapsed}
                >
                  <ChevronRight
                    className={cn(
                      "h-3 w-3 text-gray-400 transition-transform duration-200",
                      isSectionCollapsed ? "" : "rotate-90"
                    )}
                  />
                  <h3 className="text-[10px] font-semibold tracking-wider text-gray-500 uppercase group-hover:text-gray-400">
                    {section.heading}
                  </h3>
                </button>
              )}

              {/* Section Items */}
              {(!hasHeading || !isSectionCollapsed) && (
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const active = isActive(item.href);

                    return (
                      <Button
                        key={item.key}
                        variant={active ? 'default' : 'ghost'}
                        size="sm"
                        className={cn(
                          "h-7 px-2 justify-start text-xs w-full rounded-lg",
                          active
                            ? "bg-gray-800 hover:bg-gray-700 text-white"
                            : "text-gray-300 hover:bg-gray-800 hover:text-white"
                        )}
                        onClick={() => router.push(item.href)}
                      >
                        {item.icon ? (
                          <span className="mr-2">{item.icon}</span>
                        ) : (
                          <MessageSquare className="h-3.5 w-3.5 mr-2" />
                        )}
                        {item.label}
                      </Button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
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
        {/* Custom content area */}
        {!isCollapsed && (
          <div className="flex-1 overflow-hidden min-w-0 flex flex-col">
            {/* Navigation Items */}
            <div className="flex-shrink-0">
              {renderNavItems()}
            </div>

            {/* Conversation History */}
            <div className="flex-1 overflow-hidden min-w-0 border-t border-gray-700 mt-2 pt-2">
              <ConversationHistory
                conversations={conversations}
                currentConversationId={currentConversationId}
                onSelectConversation={onSelectConversation}
                onDeleteConversation={onDeleteConversation}
                isLoading={isLoadingConversations}
                collapsed={isCollapsed}
              />
            </div>
          </div>
        )}
      </Sidebar>
    </div>
  );
}


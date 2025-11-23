'use client';

import { useState, useEffect, useRef } from 'react';
import { Button, ScrollArea } from '@synteraiq/design-system';
import { MessageSquare, Clock, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useFetchChatSessions } from '@/src/features/platform/knowledge/api/useFetchChatSessions';
import { useMutateDeleteChatSession } from '@/src/features/platform/knowledge/api/useMutateDeleteChatSession';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  metadata?: any;
}

export interface ChatHistory {
  id: string;
  title: string;
  messages: Message[];
  timestamp: string;
  topics?: string[];
}

interface SegsChatHistorySidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onSelectHistory: (history: ChatHistory) => void;
  currentHistoryId?: string;
  workspaceId: string;
  onNewChat: () => void;
  shouldRefresh?: boolean;
  onRefreshComplete?: () => void;
}

export function SegsChatHistorySidebar({
  isOpen,
  onToggle,
  onSelectHistory,
  currentHistoryId,
  workspaceId,
  onNewChat,
  shouldRefresh,
  onRefreshComplete
}: SegsChatHistorySidebarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Fetch real chat sessions from backend - fetch regardless of sidebar state
  const { data: sessionsData, isLoading, refetch } = useFetchChatSessions(workspaceId, {
    limit: 50,
    enabled: !!workspaceId // Fetch on mount, not dependent on sidebar being open
  });

  const deleteMutation = useMutateDeleteChatSession();

  // Handle refresh trigger from parent
  useEffect(() => {
    if (shouldRefresh) {
      refetch().then(() => {
        if (onRefreshComplete) {
          onRefreshComplete();
        }
      });
    }
  }, [shouldRefresh, refetch, onRefreshComplete]);

  // Scroll to top whenever sessions data changes (including after refresh)
  useEffect(() => {
    if (sessionsData && scrollRef.current) {
      // Use setTimeout to ensure DOM has updated
      setTimeout(() => {
        const scrollArea = scrollRef.current?.querySelector('[data-radix-scroll-area-viewport]');
        if (scrollArea) {
          scrollArea.scrollTop = 0;
          console.log('Scrolled SEGS sidebar to top');
        }
      }, 100);
    }
  }, [sessionsData]);

  // EXACT COPY FROM ask-all - Transform backend sessions to ChatHistory format
  const histories: ChatHistory[] = sessionsData?.sessions.map((session: any) => ({
    id: session.id,
    title: session.title || 'Untitled Chat',
    messages: session.messages?.map((msg: any) => ({
      id: msg.id,
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
      timestamp: msg.created_at,
      metadata: msg.citation_metadata
    })) || [],
    timestamp: session.updated_at,
  })) || [];

  // EXACT COPY FROM ask-all - Handle session deletion
  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this chat session?')) {
      return;
    }

    try {
      await deleteMutation.mutateAsync({ sessionId, workspaceId });
      refetch(); // Refetch after deletion
      
      if (currentHistoryId === sessionId) {
        onNewChat();
      }
    } catch (error) {
      console.error('Failed to delete session:', error);
      alert('Failed to delete chat session. Please try again.');
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="w-64 border-r bg-background flex flex-col h-full overflow-hidden [&_[data-radix-scroll-area-viewport]]:!block [&_[data-radix-scroll-area-viewport]]:!min-w-0 [&_[data-radix-scroll-area-viewport]>div]:!block [&_[data-radix-scroll-area-viewport]>div]:!min-w-0"
    >
      {/* Header */}
      <div className="p-4 flex items-center justify-between flex-shrink-0">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 justify-start h-9 border-dashed"
          title="New Chat"
          onClick={onNewChat}
        >
          <Plus className="h-4 w-4 mr-2" />
          New chat
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="h-8 w-8 p-0 ml-2"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* History List */}
      <div ref={scrollRef} className="flex-1 overflow-hidden" style={{ minWidth: 'unset' }}>
        <ScrollArea className="h-full w-full" style={{ minWidth: 'unset', display: 'block' }}>
          <div className="px-3 py-2 w-full" style={{ minWidth: 'unset', display: 'block' }}>
          {isLoading ? (
            <div className="text-center py-8 px-4">
              <p className="text-xs text-muted-foreground">
                Loading sessions...
              </p>
            </div>
          ) : histories.length > 0 ? (
            <>
              <div className="px-3 py-1.5">
                <p className="text-[11px] font-medium text-muted-foreground uppercase">Recent</p>
              </div>
              {histories.map((history) => (
                <div
                  key={history.id}
                  className={`group w-full text-left px-3 py-2 hover:bg-muted/50 transition-colors rounded-lg mb-0.5 flex items-center gap-2 ${
                    currentHistoryId === history.id ? 'bg-muted' : ''
                  }`}
                >
                  <button
                    className="flex-1 text-left"
                    onClick={() => onSelectHistory(history)}
                  >
                    <p className="text-sm text-foreground truncate">
                      {history.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatDistanceToNow(new Date(history.timestamp), { addSuffix: true })}
                    </p>
                  </button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => handleDeleteSession(history.id, e)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                </div>
              ))}
            </>
          ) : (
            <div className="text-center py-8 px-4">
              <p className="text-xs text-muted-foreground">
                No conversations yet
              </p>
            </div>
          )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}


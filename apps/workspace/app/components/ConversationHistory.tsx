'use client';

import { useState, useEffect, useRef } from 'react';
import { Button, ScrollArea } from '@synteraiq/design-system';
import { Trash2, MessageSquare } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export interface Conversation {
  id: string;
  title: string;
  timestamp: string;
  messageCount?: number;
}

interface ConversationHistoryProps {
  conversations: Conversation[];
  currentConversationId?: string;
  onSelectConversation: (conversation: Conversation) => void;
  onDeleteConversation: (conversationId: string) => void;
  isLoading?: boolean;
  collapsed?: boolean;
}

export function ConversationHistory({
  conversations,
  currentConversationId,
  onSelectConversation,
  onDeleteConversation,
  isLoading,
  collapsed = false,
}: ConversationHistoryProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (collapsed) {
    return null; // Don't show conversation list when collapsed
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-hidden min-w-0">
      <ScrollArea className="h-full w-full">
        <div className="px-2 py-2">
          {isLoading ? (
            <div className="text-center py-8 px-4">
              <p className="text-xs text-gray-400">Loading conversations...</p>
            </div>
          ) : conversations.length > 0 ? (
            <>
              <div className="px-3 py-1.5">
                <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Recent</p>
              </div>
              {conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  className={`group w-full text-left px-3 py-2 hover:bg-gray-800 transition-colors rounded-lg mb-0.5 flex items-center gap-2 ${
                    currentConversationId === conversation.id ? 'bg-gray-800' : ''
                  }`}
                >
                  <button
                    className="flex-1 text-left min-w-0"
                    onClick={() => onSelectConversation(conversation)}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <MessageSquare className="h-4 w-4 text-gray-400 flex-shrink-0" />
                      <p className="text-sm text-gray-300 truncate">
                        {conversation.title}
                      </p>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formatDistanceToNow(new Date(conversation.timestamp), { addSuffix: true })}
                    </p>
                  </button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-gray-300 hover:bg-gray-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Are you sure you want to delete this conversation?')) {
                        onDeleteConversation(conversation.id);
                      }
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </>
          ) : (
            <div className="text-center py-8 px-4">
              <p className="text-xs text-gray-400">No conversations yet</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}


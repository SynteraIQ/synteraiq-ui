'use client';

import { useState } from 'react';
import { Button, ScrollArea } from '@synteraiq/design-system';
import { MessageSquare, Clock, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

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
  documentId?: string;
  documentTitle?: string;
}

interface ChatHistorySidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onSelectHistory: (history: ChatHistory) => void;
  currentHistoryId?: string;
  isMultiDocument?: boolean;
}

// Mock data for demonstration
const mockSingleDocHistories: ChatHistory[] = [
  {
    id: 'history-1',
    title: 'Summary discussion',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    messages: [
      {
        id: 'msg-1',
        role: 'user',
        content: 'Can you summarize this document?',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      },
      {
        id: 'msg-2',
        role: 'assistant',
        content: 'This document discusses AGL maintenance procedures...',
        timestamp: new Date(Date.now() - 1000 * 60 * 29).toISOString(),
      }
    ]
  },
  {
    id: 'history-2',
    title: 'Technical questions',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    messages: [
      {
        id: 'msg-3',
        role: 'user',
        content: 'What are the safety procedures?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      },
      {
        id: 'msg-4',
        role: 'assistant',
        content: 'The safety procedures include PPE requirements...',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2 + 1000 * 30).toISOString(),
      }
    ]
  }
];

const mockMultiDocHistories: ChatHistory[] = [
  {
    id: 'multi-history-1',
    title: 'Cross-document analysis',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    messages: [
      {
        id: 'multi-msg-1',
        role: 'user',
        content: 'Compare safety procedures across all documents',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      },
      {
        id: 'multi-msg-2',
        role: 'assistant',
        content: 'Analyzing safety procedures across 5 documents...',
        timestamp: new Date(Date.now() - 1000 * 60 * 44).toISOString(),
      }
    ]
  },
  {
    id: 'multi-history-2',
    title: 'Common themes research',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    messages: [
      {
        id: 'multi-msg-3',
        role: 'user',
        content: 'What are the common themes across all SOPs?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      },
      {
        id: 'multi-msg-4',
        role: 'assistant',
        content: 'The common themes identified are: safety, communication...',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3 + 1000 * 30).toISOString(),
      }
    ]
  }
];

export function ChatHistorySidebar({
  isOpen,
  onToggle,
  onSelectHistory,
  currentHistoryId,
  isMultiDocument = false
}: ChatHistorySidebarProps) {
  const histories = isMultiDocument ? mockMultiDocHistories : mockSingleDocHistories;

  if (!isOpen) {
    return (
      <div className="w-10 border-r bg-muted/10 flex flex-col">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="h-10 w-10 p-0 rounded-none"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div 
      className="w-64 border-r bg-muted/10 flex flex-col h-full overflow-hidden [&_[data-radix-scroll-area-viewport]]:!block [&_[data-radix-scroll-area-viewport]]:!min-w-0 [&_[data-radix-scroll-area-viewport]>div]:!block [&_[data-radix-scroll-area-viewport]>div]:!min-w-0"
    >
      {/* Header */}
      <div className="px-3 py-3 border-b flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Chat History</h3>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title="New Chat"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="h-7 w-7 p-0"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-hidden" style={{ minWidth: 'unset' }}>
        <ScrollArea className="h-full w-full" style={{ minWidth: 'unset', display: 'block' }}>
          <div className="p-2 space-y-1 pr-2 w-full" style={{ minWidth: 'unset', display: 'block' }}>
          {histories.length > 0 ? (
            histories.map((history) => (
              <div
                key={history.id}
                className={`group p-2.5 cursor-pointer hover:bg-accent/50 transition-colors rounded-md border w-full ${
                  currentHistoryId === history.id ? 'bg-accent/30 border-primary/30' : 'border-border'
                }`}
                onClick={() => onSelectHistory(history)}
              >
                <div className="flex items-start gap-2">
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium text-foreground truncate">
                      {history.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {history.messages[0]?.content || 'No messages'}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <Clock className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                      <span className="text-xs text-muted-foreground truncate">
                        {formatDistanceToNow(new Date(history.timestamp), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Handle delete
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 px-4">
              <MessageSquare className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">
                No chat history yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Your conversations will appear here
              </p>
            </div>
          )}
          </div>
        </ScrollArea>
      </div>

      {/* Footer */}
      <div className="p-3 border-t flex-shrink-0">
        <p className="text-xs text-muted-foreground text-center">
          {histories.length} conversation{histories.length !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}
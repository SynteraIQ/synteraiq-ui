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

// Mock data for demonstration - AGL related conversations
const mockSingleDocHistories: ChatHistory[] = [
  {
    id: 'history-1',
    title: 'PAPI calibration procedures',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    messages: [
      {
        id: 'msg-1',
        role: 'user',
        content: 'How is PAPI calibration performed and documented?',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      },
      {
        id: 'msg-2',
        role: 'assistant',
        content: 'PAPI calibration is done using a clinometer for ground calibration or check stick method. Results are documented in the calibration log and reported to AOCC after completion.',
        timestamp: new Date(Date.now() - 1000 * 60 * 29).toISOString(),
      }
    ]
  },
  {
    id: 'history-2',
    title: 'Runway entry permissions',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    messages: [
      {
        id: 'msg-3',
        role: 'user',
        content: 'What permissions are required before entering the runway?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      },
      {
        id: 'msg-4',
        role: 'assistant',
        content: 'Permission must be obtained from AOCC/ODM and ATC. The area must be taken under local control, and proper coordination with all stakeholders is required before entering the runway.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2 + 1000 * 30).toISOString(),
      }
    ]
  },
  {
    id: 'history-3',
    title: 'CAT II/III failures',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    messages: [
      {
        id: 'msg-5',
        role: 'user',
        content: 'What is the procedure during CAT II/III lighting system failures?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      },
      {
        id: 'msg-6',
        role: 'assistant',
        content: 'Immediate notification to ATC and AOCC, assessment of failure impact, implementation of standard mitigation measures, and restoration with priority based on operational requirements.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4 + 1000 * 30).toISOString(),
      }
    ]
  }
];

const mockMultiDocHistories: ChatHistory[] = [
  {
    id: 'multi-history-1',
    title: 'PPE requirements analysis',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    messages: [
      {
        id: 'multi-msg-1',
        role: 'user',
        content: 'What PPE must be worn during AGL light maintenance?',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      },
      {
        id: 'multi-msg-2',
        role: 'assistant',
        content: 'Mandatory PPE includes safety helmet, high-visibility vest, safety shoes, safety gloves, and protective eyewear. Additional PPE may be required based on specific work conditions as per SOP-203.',
        timestamp: new Date(Date.now() - 1000 * 60 * 44).toISOString(),
      }
    ]
  },
  {
    id: 'multi-history-2',
    title: 'ATC communication protocols',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    messages: [
      {
        id: 'multi-msg-3',
        role: 'user',
        content: 'How are AGL complaints from ATC communicated and recorded?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      },
      {
        id: 'multi-msg-4',
        role: 'assistant',
        content: 'AGL complaints from ATC are received through AOCC and recorded in the maintenance log. The Shift Engineer coordinates with the maintenance team and updates the status in the CMS system as per SOP-201.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3 + 1000 * 30).toISOString(),
      }
    ]
  },
  {
    id: 'multi-history-3',
    title: 'Photometric testing schedule',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    messages: [
      {
        id: 'multi-msg-5',
        role: 'user',
        content: 'How often are photometric tests required for runway lights?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      },
      {
        id: 'multi-msg-6',
        role: 'assistant',
        content: 'Photometric tests are required annually for elevated lights and every six months for inset runway lights, or as specified by DGCA regulations according to SOP-207.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5 + 1000 * 30).toISOString(),
      }
    ]
  },
  {
    id: 'multi-history-4',
    title: 'Monsoon preparedness',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    messages: [
      {
        id: 'multi-msg-7',
        role: 'user',
        content: 'How is monsoon preparedness ensured for AGL systems?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
      },
      {
        id: 'multi-msg-8',
        role: 'assistant',
        content: 'Checking low-lying areas for water accumulation, sealing cable entries, testing insulation resistance, verifying CCR trip circuits, and ensuring all drainage systems are clear before monsoon season as per SOP-212.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8 + 1000 * 30).toISOString(),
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
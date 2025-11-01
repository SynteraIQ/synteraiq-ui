'use client';

import React from 'react';
import { cn } from "../../../utils";
import { User } from 'lucide-react';
import { ChatAgent, Message } from './chat.types';
import { MarkdownRenderer } from '../../content/MarkdownRenderer';
import { ChatLoadingAnimationSimple } from './ChatLoadingAnimationSimple';
import { IQAvatar } from './IQAvatar';

export interface ChatMessagesProps {
  selectedAgent: ChatAgent | undefined;
  messages: Message[];
  isLoading?: boolean;
  className?: string;
}

export function ChatMessages({
  selectedAgent,
  messages,
  isLoading = false,
  className,
}: ChatMessagesProps) {
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getContextFromAgent = (): 'proposal' | 'approval' | 'aop' | 'project' | 'upload' | 'general' | 'sow' => {
    // Check if this is for SOW generation
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.text?.toLowerCase().includes('statement of work') || 
        lastMessage?.text?.toLowerCase().includes('sow')) {
      return 'sow';
    }
    
    // Check if this is for upload insights
    if (lastMessage?.text?.toLowerCase().includes('upload insight') || 
        lastMessage?.text?.toLowerCase().includes('upload history')) {
      return 'upload';
    }
    
    // Use agent mode if available, otherwise fallback to path detection
    if (selectedAgent?.mode) {
      // Map agent modes to context types
      const modeMap: Record<string, 'proposal' | 'approval' | 'aop' | 'project' | 'upload' | 'general' | 'sow'> = {
        'proposal': 'proposal',
        'approval': 'approval',
        'aop': 'aop',
        'project': 'project',
        'finance': 'general',
        'capex': 'proposal',
        'budget': 'aop',
      };
      
      const mappedContext = modeMap[selectedAgent.mode.toLowerCase()];
      return mappedContext || 'general';
    }
    
    // Fallback to path-based detection
    if (typeof window === 'undefined') return 'general';
    const path = window.location.pathname;
    
    if (path.includes('proposal')) return 'proposal';
    if (path.includes('approval')) return 'approval';
    if (path.includes('aop')) return 'aop';
    if (path.includes('project')) return 'project';
    return 'general';
  };


  React.useEffect(() => {

    // If the last message is a component, don't scroll
    if (messages.length > 0 && !!messages[messages.length - 1].component) {
      return;
    }

    scrollToBottom();
  }, [messages]);

  return (
    <div className={cn(
      "h-full flex flex-col",
      className
    )}>
      <div className="flex-1 overflow-y-auto py-8">
        <div className="max-w-2xl mx-auto px-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-3",
                message.sender === 'user' ? "justify-end" : "justify-start"
              )}
            >
              {message.sender === 'bot' && (
                <div className="flex-shrink-0 mt-1">
                  <IQAvatar size="sm" />
                </div>
              )}

              <div
                className={cn(
                  "relative max-w-[85%]",
                  message.sender === 'user' ? "" : ""
                )}
              >
                <div
                  className={cn(
                    "rounded-lg",
                    message.sender === 'user'
                      ? "bg-primary/10 text-foreground px-4 py-3"
                      : "bg-card border border-border shadow-sm px-4 py-3"
                  )}
                >
                  {message.text && (
                    <div className="text-sm leading-relaxed break-words">
                      {message.sender === 'bot' ? (
                        <MarkdownRenderer 
                          markdown={message.text} 
                          className="text-sm"
                        />
                      ) : (
                        <p className="whitespace-pre-wrap">{message.text}</p>
                      )}
                    </div>
                  )}
                  {message.component && (
                    <div className={cn(
                      "mt-3",
                      !message.text && "mt-0"
                    )}>
                      {message.component}
                    </div>
                  )}
                </div>
              </div>

              {message.sender === 'user' && (
                <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-primary-foreground" />
                </div>
              )}
            </div>
          ))}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex-shrink-0 mt-1">
                  <IQAvatar size="sm" animate />
                </div>
                <div className="bg-card border border-border shadow-sm px-4 py-3 rounded-lg">
                  <ChatLoadingAnimationSimple context={getContextFromAgent()} />
                </div>
              </div>
            )}
        </div>
      </div>
      <div ref={messagesEndRef} />
    </div>
  );
}
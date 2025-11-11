'use client';

import { User } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import { cn } from '../../../../utils/cn';
import { MarkdownRenderer } from '../../../content/MarkdownRenderer';
import { ChatLoadingAnimationSimple } from '../../../ai/ai-chat/ChatLoadingAnimationSimple';
import { IQAvatar } from '../../../ai/ai-chat/IQAvatar';
import { useIqPanel } from './IqPanelProvider';

export interface IQPanelMessage {
  id: string;
  text?: string;
  component?: React.ReactNode;
  sender: 'user' | 'bot';
  timestamp: string;
}

export interface IQPanelChatMessagesProps {
  className?: string;
}

export const IQPanelChatMessages: React.FC<IQPanelChatMessagesProps> = ({
  className
}) => {
  const {
    chatMessages,
    isLoading,
    selectedAgent,
    sendMessage,
    renderDynamicSchema,
    dynamicRegistryStatus,
  } = useIqPanel();
  const scrollRef = useRef<HTMLDivElement>(null);
  const registryStatus = dynamicRegistryStatus ?? { isReady: true, isInitializing: false, error: null };

  // Callback handler for dynamic components
  const handleDynamicCallback = React.useCallback((type: string, message: string) => {
    if (type === 'chat_message') {
      sendMessage(message);
    }
  }, [sendMessage]);

  const formatDynamicStatus = (status?: string, error?: string) => {
    if (!status || status === 'rendered') {
      return null;
    }

    if (status === 'initializing') {
      return 'Preparing interactive insight…';
    }

    if (status === 'unavailable') {
      return 'Dynamic insight is currently unavailable.';
    }

    if (status === 'error') {
      return error ? `Dynamic insight failed to load: ${error}` : 'Dynamic insight failed to load.';
    }

    return typeof status === 'string' ? status : null;
  };

  const getContextFromAgent = (): 'proposal' | 'approval' | 'aop' | 'project' | 'upload' | 'general' | 'sow' => {
    // Check if this is for SOW generation
    const lastMessage = chatMessages[chatMessages.length - 1];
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

  // Auto-scroll to latest
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);


  return (
    <div className={cn("flex flex-col w-full h-full", className)}>
      {/* Messages Container with improved scrolling */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 max-h-full">
        {/* Loading skeleton */}
        {isLoading && chatMessages.length === 0 && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-[80%]">
              <div className="flex-shrink-0 mt-1">
                <IQAvatar size="md" animate />
              </div>
              <div className="bg-card border rounded-lg p-4 shadow-sm animate-pulse">
                <div className="h-3 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {chatMessages.length === 0 && !isLoading && (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <div className="mb-4">
                <IQAvatar size="lg" className="opacity-50" />
              </div>
              <p className="text-sm">Start a conversation...</p>
            </div>
          </div>
        )}

        {/* Messages */}
        {chatMessages.length > 0 && (
          <div className="space-y-6 pb-4">
            {chatMessages.map((message, index) => {
              let dynamicStatusText = formatDynamicStatus(message.dynamicStatus, message.dynamicError);
              if (!dynamicStatusText && message.dynamicSchema && !registryStatus.isReady) {
                const fallbackStatus = registryStatus.isInitializing
                  ? 'initializing'
                  : registryStatus.error
                    ? 'error'
                    : 'unavailable';
                dynamicStatusText = formatDynamicStatus(fallbackStatus, registryStatus.error?.message);
              }

              return (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3 animate-slide-in",
                    message.sender === 'user' ? "justify-end" : "justify-start"
                  )}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {message.sender === 'bot' && (
                    <div className="flex-shrink-0 mt-1">
                      <IQAvatar size="md" />
                    </div>
                  )}

                  <div
                    className={cn(
                      "relative max-w-[85%] group",
                      message.sender === 'user' ? "order-first" : ""
                    )}
                  >
                    <div
                      className={cn(
                        "rounded-lg px-4 py-3 transition-all duration-200",
                        message.sender === 'user'
                          ? "bg-primary/10 text-foreground shadow-sm"
                          : "bg-card border border-border shadow-sm hover:shadow-md"
                      )}
                    >
                      {message.text && (
                        <div className="text-sm leading-relaxed break-words">
                          <MarkdownRenderer
                            markdown={message.text}
                            className="text-sm"
                          />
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
                      {message.dynamicSchema && renderDynamicSchema && (
                        <div
                          className={cn(
                            "mt-3",
                            !message.text && !message.component && "mt-0"
                          )}
                        >
                          {renderDynamicSchema(message.dynamicSchema, { onCallback: handleDynamicCallback })}
                        </div>
                      )}
                      {message.dynamicSchemas && renderDynamicSchema && (
                        <div
                          className={cn(
                            "mt-3",
                            !message.text && !message.component && "mt-0"
                          )}
                        >
                          {renderDynamicSchema(message.dynamicSchemas, { onCallback: handleDynamicCallback })}
                        </div>
                      )}
                      {dynamicStatusText && (
                        <div className="mt-2 text-xs text-muted-foreground">
                          {dynamicStatusText}
                        </div>
                      )}
                    </div>

                    {/* Timestamp on hover */}
                    <div className={cn(
                      "text-xs text-muted-foreground mt-1 opacity-0 group-hover:opacity-100 transition-opacity",
                      message.sender === 'user' ? "text-right" : "text-left"
                    )}>
                      {new Date(message.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>

                  {message.sender === 'user' && (
                    <div className="flex-shrink-0 w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-sm">
                      <User className="w-5 h-5 text-primary-foreground" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Loading indicator with SynteraIQ branding */}
            {isLoading && (
              <div className="flex gap-3 justify-start animate-slide-in">
                <div className="flex-shrink-0 mt-1">
                  <IQAvatar size="md" animate />
                </div>
                <div className="bg-card border border-border rounded-lg px-4 py-3 shadow-sm">
                  <ChatLoadingAnimationSimple context={getContextFromAgent()} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Scroll anchor */}
        <div ref={scrollRef} />
      </div>
    </div>
  );
};

export default IQPanelChatMessages;
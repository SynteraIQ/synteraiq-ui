'use client';

import React, { useEffect, useRef } from 'react';
import { useChat } from '../ai/ai-chat/ChatProvider';
import { ChatMessages } from '../ai/ai-chat/ChatMessages';
import { ChatLoadingAnimation } from '../ai/ai-chat/ChatLoadingAnimation';
import { FollowUpSuggestions } from './FollowUpSuggestions';
import { Sparkles, MessageSquare } from 'lucide-react';
import type { ChatDrawerContentProps } from './chat-drawer.types';

/**
 * ChatDrawerContent Component
 * 
 * Main content area of the ChatDrawer:
 * - Displays chat messages using ChatMessages component
 * - Shows loading animation when bot is responding
 * - Empty state with suggestions
 * - Error state with retry button
 * - Auto-scrolls to bottom on new messages
 */
export const ChatDrawerContent: React.FC<ChatDrawerContentProps> = ({
  suggestionMode = 'with-followups',
  className = '',
}) => {
  const {
    messages,
    isLoading,
    error,
    selectedAgent,
    chatSuggestions,
    sendMessage,
  } = useChat();

  const contentRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Error state
  if (error) {
    return (
      <div className={`flex-1 overflow-y-auto p-4 ${className}`}>
        <div className="flex flex-col items-center justify-center h-full text-center px-4">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
            <span className="text-2xl">⚠️</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Something went wrong
          </h3>
          <p className="text-sm text-gray-600 mb-4 max-w-sm">
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors text-sm font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Check if we should show suggestions
  const shouldShowEmptySuggestions = suggestionMode !== 'none' && messages.length === 0 && !isLoading;

  // Empty state with suggestions
  if (shouldShowEmptySuggestions) {
    return (
      <div
        ref={contentRef}
        className={`flex-1 overflow-y-auto p-4 ${className}`}
      >
        <div className="flex flex-col items-center justify-center h-full text-center px-4">
          {/* Welcome Icon */}
          <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center mb-4 shadow-lg">
            <Sparkles className="w-8 h-8 text-white" />
          </div>

          {/* Welcome Message */}
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {selectedAgent?.welcomeMessage || 'How can I help you today?'}
          </h3>
          <p className="text-sm text-gray-600 mb-6 max-w-sm">
            {selectedAgent?.description || 'Ask me anything about your workspace, documents, or projects.'}
          </p>

          {/* Suggested Topics */}
          {chatSuggestions && chatSuggestions.length > 0 && (
            <div className="w-full max-w-md">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3 text-left">
                Try asking:
              </p>
              <div className="space-y-2">
                {chatSuggestions.slice(0, 4).map((suggestion) => (
                  <button
                    key={suggestion.id}
                    onClick={() => sendMessage(suggestion.prompt)}
                    className="w-full text-left px-4 py-3 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <MessageSquare className="w-4 h-4 text-gray-400 group-hover:text-purple-600 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 group-hover:text-purple-900">
                          {suggestion.title}
                        </p>
                        {suggestion.description && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            {suggestion.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Messages view
  return (
    <div
      ref={contentRef}
      className={`flex-1 overflow-y-auto p-4 ${className}`}
    >
      <ChatMessages
        selectedAgent={selectedAgent}
        messages={messages}
        isLoading={isLoading}
      />

      {/* Follow-up suggestions after bot response */}
      {suggestionMode === 'with-followups' && messages.length > 0 && !isLoading && (
        <FollowUpSuggestions 
          lastMessage={messages[messages.length - 1]}
          suggestions={chatSuggestions}
          onSuggestionClick={sendMessage}
        />
      )}

      {/* Typing indicator */}
      {isLoading && (
        <div className="flex items-start gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1">
            <ChatLoadingAnimation context="general" />
          </div>
        </div>
      )}

      {/* Scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
};

ChatDrawerContent.displayName = 'ChatDrawerContent';


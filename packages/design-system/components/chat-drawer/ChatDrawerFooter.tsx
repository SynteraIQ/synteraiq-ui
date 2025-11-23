'use client';

import React, { useState, useCallback } from 'react';
import { useChat } from '../ai/ai-chat/ChatProvider';
import { Send } from 'lucide-react';
import type { ChatDrawerFooterProps } from './chat-drawer.types';

/**
 * ChatDrawerFooter Component
 * 
 * Footer section with input area:
 * - Text input with auto-expansion
 * - File attachment support
 * - Context-aware suggestions
 * - Quick action buttons
 * - Send button
 */
export const ChatDrawerFooter: React.FC<ChatDrawerFooterProps> = ({
  enableMentions = false,
  enableAttachments = false,
  suggestions = [],
  actions = [],
  suggestionMode = 'with-followups',
  className = '',
}) => {
  const { sendMessage, isLoading, messages } = useChat();
  const [message, setMessage] = useState('');
  // Simplified: Remove file attachments for cleaner UI
  // const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  }, []);

  const handleMessageChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setMessage(e.target.value);
      adjustTextareaHeight();
    },
    [adjustTextareaHeight]
  );

  const handleSendMessage = useCallback(async () => {
    if (!message.trim() || isLoading) return;

    const messageToSend = message.trim();
    setMessage('');
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    // Send message
    await sendMessage(messageToSend);
  }, [message, isLoading, sendMessage]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    },
    [handleSendMessage]
  );

  const handleActionClick = useCallback(
    (action: string) => {
      setMessage(action);
      adjustTextareaHeight();
      textareaRef.current?.focus();
    },
    [adjustTextareaHeight]
  );

  // Only show footer suggestions in 'empty-only' mode when there are no messages
  const showFooterSuggestions = suggestionMode === 'empty-only' && messages.length === 0 && suggestions.length > 0;

  return (
    <div className={`flex-shrink-0 border-t border-gray-200 bg-white ${className}`}>
      {/* Suggestions Chips (only in empty-only mode when empty) */}
      {showFooterSuggestions && (
        <div className="px-4 pt-3 pb-2">
          <p className="text-xs text-gray-500 mb-2">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.slice(0, 3).map((suggestion, index) => (
              <button
                key={index}
                onClick={() => {
                  setMessage(suggestion);
                  adjustTextareaHeight();
                  textareaRef.current?.focus();
                }}
                type="button"
                className="px-3 py-1.5 text-sm rounded-full bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 hover:border-purple-300 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="px-4 py-3">
        <div className="flex items-end gap-2">
          {/* Text Input */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleMessageChange}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              rows={1}
              className="w-full px-4 py-2 pr-10 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none overflow-hidden"
              disabled={isLoading}
              style={{ minHeight: '40px', maxHeight: '120px' }}
            />
          </div>

          {/* Send Button */}
          <button
            onClick={handleSendMessage}
            type="button"
            disabled={!message.trim() || isLoading}
            className="flex-shrink-0 p-2 rounded-md bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Send message"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

ChatDrawerFooter.displayName = 'ChatDrawerFooter';


'use client';

import React from 'react';
import type { Message, ChatSuggestion } from '../ai/ai-chat/chat.types';

interface FollowUpSuggestionsProps {
  lastMessage: Message;
  suggestions: ChatSuggestion[];
  onSuggestionClick: (text: string) => void;
  className?: string;
}

/**
 * FollowUpSuggestions - Shows contextual suggestions after bot responses
 */
export const FollowUpSuggestions: React.FC<FollowUpSuggestionsProps> = ({
  lastMessage,
  suggestions,
  onSuggestionClick,
  className = '',
}) => {
  // Only show after bot responses
  if (lastMessage.role !== 'assistant' || !suggestions || suggestions.length === 0) {
    return null;
  }

  return (
    <div className={`pb-3 ${className}`}>
      <div className="text-xs text-gray-500 mb-2 font-medium">Follow-up:</div>
      <div className="flex flex-wrap gap-2">
        {suggestions.slice(0, 3).map((suggestion) => (
          <button
            key={suggestion.id}
            onClick={() => onSuggestionClick(suggestion.prompt)}
            className="px-3 py-1.5 text-sm rounded-full bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 hover:border-purple-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
          >
            {suggestion.title}
          </button>
        ))}
      </div>
    </div>
  );
};


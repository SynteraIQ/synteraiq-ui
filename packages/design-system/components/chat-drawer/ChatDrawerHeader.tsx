'use client';

import React from 'react';
import { X, Minus, History, ChevronDown } from 'lucide-react';
import type { ChatDrawerHeaderProps } from './chat-drawer.types';

/**
 * ChatDrawerHeader Component
 * 
 * Header section of the ChatDrawer with:
 * - Title and context badge
 * - Minimize button
 * - History button (show conversation list)
 * - Close button
 * - Optional model selector
 */
export const ChatDrawerHeader: React.FC<ChatDrawerHeaderProps> = ({
  title,
  contextType,
  onClose,
  onMinimize,
  onShowHistory,
  availableModels,
  selectedModel,
  onModelChange,
}) => {
  return (
    <div className="flex-shrink-0 border-b border-gray-200 bg-white px-4 py-3">
      {/* Title Row */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {/* Context Badge */}
          {contextType && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800 flex-shrink-0">
              {contextType}
            </span>
          )}
          
          {/* Title */}
          <h2 className="text-lg font-semibold text-gray-900 truncate">
            {title}
          </h2>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* History Button */}
          {onShowHistory && (
            <button
              onClick={onShowHistory}
              type="button"
              className="p-2 rounded-md hover:bg-gray-100 transition-colors"
              title="Conversation History"
              aria-label="Show conversation history"
            >
              <History className="w-5 h-5 text-gray-600" />
            </button>
          )}

          {/* Minimize Button */}
          {onMinimize && (
            <button
              onClick={onMinimize}
              type="button"
              className="p-2 rounded-md hover:bg-gray-100 transition-colors"
              title="Minimize"
              aria-label="Minimize chat"
            >
              <Minus className="w-5 h-5 text-gray-600" />
            </button>
          )}

          {/* Close Button */}
          <button
            onClick={onClose}
            type="button"
            className="p-2 rounded-md hover:bg-gray-100 transition-colors"
            title="Close"
            aria-label="Close chat"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Model Selector Row (Optional) */}
      {availableModels && availableModels.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Model:</span>
          <div className="relative">
            <select
              value={selectedModel}
              onChange={(e) => onModelChange?.(e.target.value)}
              className="appearance-none bg-white border border-gray-300 rounded-md py-1 pl-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {availableModels.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>
      )}
    </div>
  );
};

ChatDrawerHeader.displayName = 'ChatDrawerHeader';


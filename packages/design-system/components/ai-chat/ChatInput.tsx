'use client';

import { Send } from 'lucide-react';
import React from 'react';
import { cn } from "../../utils";
import { Button, Input } from '../ui';
import { OneTapAction } from './chat.types';

export interface ChatInputProps {
  onSendMessage: (message: string) => Promise<void>;
  isLoading?: boolean;
  placeholder?: string;
  className?: string;
  oneTapActions?: OneTapAction[];
  appendMockMessage: (message: string | React.ReactNode, role?: 'user' | 'bot') => void;
  setIsLoading: (loading: boolean) => void;
}

export function ChatInput({
  onSendMessage,
  isLoading = false,
  placeholder = "Type your message...",
  className,
  oneTapActions,
  appendMockMessage,
  setIsLoading
}: ChatInputProps) {
  const [message, setMessage] = React.useState('');
  const [isSending, setIsSending] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isSending || isLoading) return;

    setIsSending(true);
    try {
      await onSendMessage(message.trim());
      setMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const handleActionClick = async (action: OneTapAction) => {

    if (action.onClick) {
      action.onClick();
    }
    
    if (action.mockResponse) {
      appendMockMessage(action.actionMessage, 'user');
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsLoading(false);
      appendMockMessage(action.mockResponse, 'bot');
    }
  };

  return (
    <div className={cn("border-t border-gray-200 p-2 space-y-2 bg-gray-50", className)}>
      {oneTapActions && oneTapActions.length > 0 && (
        <div className="flex gap-2 flex-wrap px-2">
          {oneTapActions.map((action, index) => (
            <button
              key={index}
              onClick={async () => {
                await handleActionClick(action);
              }}
              className="px-3 py-1.5 text-xs font-medium rounded-full border border-gray-300 bg-white hover:bg-gray-50 hover:border-purple-400 text-gray-700 transition-colors"
            >
              {action.actionTitle}
            </button>
          ))}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isSending || isLoading}
            className="resize-none"
          />
        </div>
        
        <Button
          type="submit"
          disabled={!message.trim() || isSending || isLoading}
          className={cn(
            "bg-purple-600 hover:bg-purple-700 text-white px-3",
          )}
        >
          {isSending ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </form>
    </div>
  );
}
'use client';

import React from 'react';
import { Send, RotateCcw } from 'lucide-react';
import { Button } from '../../ui/Button/Button';
import { Input } from '../../ui/Input/Input';
import { cn } from "../../../utils";

export interface AIBottomProps {
  onSendMessage: (message: string) => Promise<void>;
  onGoBack?: () => void;
  isLoading?: boolean;
  showBackButton?: boolean;
  placeholder?: string;
  className?: string;
  buttonClassName?: string;
}

export default function AIBottom({
  onSendMessage,
  onGoBack,
  isLoading = false,
  showBackButton = false,
  placeholder = "Type your message...",
  className,
  buttonClassName
}: AIBottomProps) {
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

  return (
    <div className={cn("border-t border-gray-200 p-4 bg-gray-50", className)}>
      {showBackButton && (
        <div className="mb-3">
          <Button
            onClick={onGoBack}
            variant="ghost"
            size="sm"
            className={cn(
              "text-purple-600 hover:text-purple-700 hover:bg-purple-50",
              buttonClassName,
              
            )}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Back to options
          </Button>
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
            buttonClassName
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
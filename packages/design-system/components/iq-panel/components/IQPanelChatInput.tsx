'use client';

import React, { useMemo, useState } from 'react';
import { Send } from 'lucide-react';
import { Button } from '../../';
import { Input } from '../../';
import { cn } from '../../../utils/cn';
import { useIqPanel } from './IqPanelProvider';

interface IQPanelChatInputProps {
  className?: string;
}

export const IQPanelChatInput: React.FC<IQPanelChatInputProps> = ({
  className
}) => {

  const { sendMessage, activeView, setIsShowingChat, handleActionExecution, appendMessage } = useIqPanel();
  const [value, setValue] = useState('');
  const disabled = false; // TODO: Add loading state to context if needed

  const placeholder = useMemo(() => {
    return activeView?.inputPlaceholder || 'Type your response...';
  }, [activeView]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (value.trim() && !disabled) {
        handleSend();
      }
    }
  };

  const handleSend = async () => {
    const trimmedValue = value.trim();

    // Checks if the message matches the quick action
    const matchedQuickAction = activeView?.quickActions?.find((action) => {
      const userPrompt = action.userPrompt?.toLowerCase();
      const label = action.label?.toLowerCase();
      const input = trimmedValue.toLowerCase();

      return userPrompt?.includes(input) || label?.includes(input);
    });

    // pretends it's sending a message and executes the quick action logic
    if (matchedQuickAction) {
      setIsShowingChat(true);
      appendMessage(trimmedValue, 'user');
      setValue('');
      await new Promise(resolve => setTimeout(resolve, 1000));
      appendMessage('Sure!', 'bot');
      await new Promise(resolve => setTimeout(resolve, 2000));
      handleActionExecution(matchedQuickAction);
      return;
    }

    if (trimmedValue && !disabled) {
      setIsShowingChat(true);
      sendMessage(trimmedValue);
      setValue('');
    }
  };


  return (
    <div className={cn("flex gap-2", className)}>
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        className="flex-1"
      />
      <Button
        onClick={handleSend}
        disabled={disabled || !value.trim()}
        size="icon"
        className={cn(
          "h-10 w-10 rounded-full",
          value.trim() && !disabled
            ? "bg-primary hover:bg-primary/90 text-primary-foreground"
            : "bg-muted text-muted-foreground cursor-not-allowed hover:bg-muted"
        )}
      >
        {disabled ? (
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
};

export default IQPanelChatInput;
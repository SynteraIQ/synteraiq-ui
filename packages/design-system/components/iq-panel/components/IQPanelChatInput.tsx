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

  const { sendMessage, getMatchedQuickActionFromInput, setIsShowingChat, handleActionExecution, appendMessage, inputPlaceholder } = useIqPanel();
  const [value, setValue] = useState('');
  const disabled = false; // TODO: Add loading state to context if needed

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

    const matchedQuickAction = getMatchedQuickActionFromInput(trimmedValue);

    // pretends it's sending a message and executes the quick action logic
    if (matchedQuickAction) {
      setIsShowingChat(true);
      appendMessage(trimmedValue, 'user');
      setValue('');
      handleActionExecution(matchedQuickAction, false);
      return;
    }

    if (trimmedValue && !disabled) {
      setIsShowingChat(true);
      sendMessage(trimmedValue);
      setValue('');
    }
  };


  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex-1 relative">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={inputPlaceholder || 'Ask me anything...'}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className="border border-border/50 bg-background hover:border-border focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 rounded-full px-4 pr-12 transition-all"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2">
          <Button
            onClick={handleSend}
            disabled={disabled || !value.trim()}
            size="sm"
            variant="ghost"
            className={cn(
              "h-8 w-8 p-0 rounded-full transition-all duration-200",
              value.trim() && !disabled
                ? "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-md hover:shadow-lg"
                : "hover:bg-muted"
            )}
          >
            {disabled ? (
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className={cn(
                "h-4 w-4 transition-colors",
                value.trim() && !disabled 
                  ? "text-white" 
                  : "text-muted-foreground"
              )} />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default IQPanelChatInput;
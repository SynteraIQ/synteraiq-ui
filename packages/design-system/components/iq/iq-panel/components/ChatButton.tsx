'use client';

import React, { useCallback } from 'react';
import { Button } from '../../../shared/ui/Button/Button';
import { MessageSquare } from 'lucide-react';
import { cn } from '../../../../utils';
import { useIqPanel } from './IqPanelProvider';

export interface ChatButtonProps {
  /**
   * Custom className for styling
   */
  className?: string;
  
  /**
   * Button size - defaults to 'sm' to match typical action buttons
   */
  size?: 'sm' | 'default' | 'lg';
  
  /**
   * Hide the button if chat is disabled
   */
  hideWhenDisabled?: boolean;
}

/**
 * Reusable "Ask AI" chat button component
 * 
 * Use this in action button areas to provide chat access alongside other actions
 * like "Create User", "New Chain", etc.
 * 
 * @example
 * ```tsx
 * <div className="flex items-center justify-end gap-2">
 *   <Button>Create User</Button>
 *   <ChatButton />
 * </div>
 * ```
 */
export const ChatButton: React.FC<ChatButtonProps> = ({
  className = '',
  size = 'sm',
  hideWhenDisabled = true,
}) => {
  const { isShowingChat, setIsShowingChat, showChatEnabled } = useIqPanel();

  // Memoize chat toggle handler to prevent infinite loops
  const handleChatToggle = useCallback(() => {
    if (setIsShowingChat) {
      setIsShowingChat(!isShowingChat);
    }
  }, [isShowingChat, setIsShowingChat]);

  // Hide if chat is disabled (unless explicitly told not to)
  if (hideWhenDisabled && !showChatEnabled) {
    return null;
  }

  return (
    <Button
      variant="outline"
      size={size}
      onClick={handleChatToggle}
      type="button"
      className={cn(
        "gap-2 shadow-sm hover:shadow-md font-medium",
        "bg-gradient-to-r from-purple-500 to-purple-600 text-white border-purple-600",
        "hover:from-purple-600 hover:to-purple-700 hover:border-purple-700",
        "cursor-pointer relative z-10",
        className
      )}
      title={isShowingChat ? "Hide chat" : "Ask AI"}
      aria-label={isShowingChat ? "Hide AI chat" : "Open AI chat"}
    >
      <MessageSquare className="h-4 w-4" />
      {isShowingChat ? 'Hide Chat' : 'Ask AI'}
    </Button>
  );
};


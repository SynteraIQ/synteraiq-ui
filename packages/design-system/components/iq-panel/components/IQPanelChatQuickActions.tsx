'use client';

import React from 'react';
import { IQPanelAction } from './iq-panel.types';
import { cn } from '../../../utils/cn';
import { useIqPanel } from './IqPanelProvider';

export interface IQPanelChatQuickActionsProps {
  className?: string;
  title?: string;
}

export const IQPanelChatQuickActions: React.FC<IQPanelChatQuickActionsProps> = ({
  className,
  title = "Quick actions"
}) => {
  const { activeView, updateActiveView, appendMessage, setIsShowingChat, sendMessage } = useIqPanel();
  const disabled = false; // TODO: Add loading state to context if needed

  const actions: IQPanelAction[] = activeView?.quickActions || [];
  if (actions.length === 0) return null;

  const handleActionClick = async (action: IQPanelAction) => {
    console.log('action', action)
    if (disabled) return;

    // Handle built-in action types
    if (action.onClick) {
      action.onClick();
      return;
    }

    if (action.viewHref) {
      setIsShowingChat(false);
      updateActiveView(action.viewHref);
      return;
    }

    if (action.mockResponse) {
      setIsShowingChat(true);
      appendMessage(action.userPrompt || action.label, 'user');
      await new Promise(resolve => setTimeout(resolve, 1000));
      appendMessage(action.mockResponse, 'bot');
      return;
    }

    setIsShowingChat(true);
    sendMessage(action.userPrompt);
  };

  return (
    <div className={cn("space-y-3", className)}>
      {title && (
        <div className="text-xs text-muted-foreground">{title}</div>
      )}
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={() => handleActionClick(action)}
            disabled={disabled}
            className={cn(
              "px-3 py-1.5 text-xs rounded-full border transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed",
              "bg-muted hover:bg-muted/80 border-border/50 hover:border-primary/30"
            )}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default IQPanelChatQuickActions;
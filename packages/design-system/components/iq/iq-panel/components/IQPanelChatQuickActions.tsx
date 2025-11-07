'use client';

import React from 'react';
import { IQPanelAction } from './iq-panel.types';
import { cn } from '../../../../utils/cn';
import { useIqPanel } from './IqPanelProvider';

export interface IQPanelChatQuickActionsProps {
  className?: string;
  title?: string;
}

export const IQPanelChatQuickActions: React.FC<IQPanelChatQuickActionsProps> = ({
  className,
  title // Kept for backwards compatibility but not rendered
}) => {
  const { activeView, handleActionExecution, quickActions, chatMessages } = useIqPanel();
  const disabled = false; // TODO: Add loading state to context if needed

  // Filter quick actions based on when condition
  const filteredQuickActions = quickActions.filter(action => action.when ? action.when() : true);
  if (filteredQuickActions.length === 0) return null;

  // Hide quick actions after first message (Perplexity/ChatGPT style)
  if (chatMessages.length > 0) return null;

  return (
    <div className={cn("", className)}>
      {/* Horizontal scrollable chips - no label, compact */}
      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex gap-1.5 pb-1">
          {filteredQuickActions.map((action) => {
            return (
              <button
                key={action.id}
                onClick={() => handleActionExecution(action)}
                disabled={disabled}
                className={cn(
                  "px-2.5 py-1.5 text-xs rounded-full border transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap flex-shrink-0",
                  "bg-muted hover:bg-muted/80 border-border/50 hover:border-primary/30"
                )}
              >
                {action.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  );
};

export default IQPanelChatQuickActions;
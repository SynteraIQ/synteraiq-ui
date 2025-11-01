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
  title = "Quick actions"
}) => {
  const { activeView, handleActionExecution, quickActions } = useIqPanel();
  const disabled = false; // TODO: Add loading state to context if needed

  // Filter quick actions based on when condition
  const filteredQuickActions = quickActions.filter(action => action.when ? action.when() : true);
  if (filteredQuickActions.length === 0) return null;


  return (
    <div className={cn("space-y-3", className)}>
      {title && (
        <div className="text-xs text-muted-foreground">{title}</div>
      )}
      <div className="flex flex-wrap gap-2">
        {filteredQuickActions.map((action) => {
          return (
            <button
              key={action.id}
              onClick={() => handleActionExecution(action)}
              disabled={disabled}
              className={cn(
                "px-3 py-1.5 text-xs rounded-full border transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed",
                "bg-muted hover:bg-muted/80 border-border/50 hover:border-primary/30"
              )}
            >
              {action.label}
            </button>
          )
        })}
      </div>
    </div>
  );
};

export default IQPanelChatQuickActions;
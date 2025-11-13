'use client';

import React from 'react';
import { IQPanelAction } from './iq-panel.types';
import { cn } from '../../../../utils/cn';
import { useIqPanel } from './IqPanelProvider';
import { ChatChip } from '../../../ai/ai-chat/ChatChip';

export interface IQPanelChatQuickActionsProps {
  className?: string;
  title?: string;
}

/**
 * IQPanelChatQuickActions
 *
 * Displays quick action chips in chat interface using the centralized ChatChip component.
 * - Google-style design
 * - Horizontal scrollable
 * - Hides after first message
 * - Uses reusable ChatChip component
 */
export const IQPanelChatQuickActions: React.FC<IQPanelChatQuickActionsProps> = ({
  className,
  title // Kept for backwards compatibility but not rendered
}) => {
  const { activeView, handleActionExecution, quickActions, isShowingChat } = useIqPanel();
  const disabled = false; // TODO: Add loading state to context if needed

  // Filter quick actions based on when condition
  const filteredQuickActions = quickActions.filter(action => action.when ? action.when() : true);
  if (filteredQuickActions.length === 0) return null;

  // Hide quick actions when in active chat mode
  // Show them again when user navigates back (isShowingChat = false)
  if (isShowingChat) return null;

  return (
    <div className={cn("", className)}>
      {/* Horizontal scrollable chips - Google style, no label */}
      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex gap-2 pb-1">
          {filteredQuickActions.map((action) => {
            return (
              <ChatChip
                key={action.id}
                label={action.label}
                onClick={() => handleActionExecution(action)}
                disabled={disabled}
                variant="default"
                size="sm"
              />
            )
          })}
        </div>
      </div>
    </div>
  );
};

export default IQPanelChatQuickActions;
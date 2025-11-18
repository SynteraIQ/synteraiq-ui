'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { cn } from '../../../utils/cn';
import { Button } from '../../shared/ui';
import { useIqPanel } from '../iq-panel/components/IqPanelProvider';
import type { RowChatContext } from '../iq-panel/components/chat-context.types';

export interface RowChatTriggerProps {
  context: RowChatContext;
  onOpen?: () => void;
  className?: string;
  title?: string;
}

export const RowChatTrigger: React.FC<RowChatTriggerProps> = ({
  context,
  onOpen,
  className,
  title = 'Discuss in chat',
}) => {
  const { openChatContext } = useIqPanel();

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (openChatContext) {
      await openChatContext(context);
    }
    onOpen?.();
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={title}
      title={title}
      onClick={handleClick}
      className={cn(
        'h-8 w-8 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors',
        className,
      )}
    >
      <MessageCircle className="h-4 w-4" />
    </Button>
  );
};



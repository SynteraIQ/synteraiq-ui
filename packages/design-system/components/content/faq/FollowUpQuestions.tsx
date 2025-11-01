'use client';

import React, { useState } from 'react';
import { MessageCircle, ChevronDown } from 'lucide-react';
import { cn } from '../../../utils';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '../../shared/ui';

export interface FollowUpQuestionsProps {
  questions: string[];
  onQuestionClick?: (question: string) => void;
  className?: string;
  title?: string;
}

export const FollowUpQuestions: React.FC<FollowUpQuestionsProps> = ({
  questions,
  onQuestionClick,
  className,
  title = 'Follow-up questions:'
}) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!questions || questions.length === 0) {
    return null;
  }

  // Show single question without collapse UI
  if (questions.length === 1) {
    return (
      <div className={cn('space-y-2', className)}>
        <p className="text-xs text-muted-foreground font-medium">{title}</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onQuestionClick?.(questions[0])}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5',
              'text-xs text-foreground',
              'bg-muted/50 border border-border rounded-md',
              'hover:bg-accent hover:border-primary/20',
              'transition-all duration-200',
              'cursor-pointer'
            )}
          >
            <MessageCircle className="h-3 w-3 flex-shrink-0" />
            <span className="text-left line-clamp-2">{questions[0]}</span>
          </button>
        </div>
      </div>
    );
  }

  // Show collapsible UI for multiple questions
  const firstQuestion = questions[0];
  const remainingQuestions = questions.slice(1);

  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-xs text-muted-foreground font-medium">{title}</p>

      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        {/* First question - always visible */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onQuestionClick?.(firstQuestion)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5',
              'text-xs text-foreground',
              'bg-muted/50 border border-border rounded-md',
              'hover:bg-accent hover:border-primary/20',
              'transition-all duration-200',
              'cursor-pointer'
            )}
          >
            <MessageCircle className="h-3 w-3 flex-shrink-0" />
            <span className="text-left line-clamp-2">{firstQuestion}</span>
          </button>
        </div>

        {/* Collapsible trigger */}
        <CollapsibleTrigger
          className={cn(
            'flex items-center gap-1.5 text-xs text-primary',
            'hover:text-primary/80 hover:underline transition-colors duration-200',
            'py-1 px-2',
            'w-fit'
          )}
        >
          <span className="font-medium">
            {isOpen ? 'Show less' : `Show ${remainingQuestions.length} more`}
          </span>

        </CollapsibleTrigger>

        {/* Remaining questions - collapsible */}
        <CollapsibleContent>
          <div className="flex flex-wrap gap-2 pt-1">
            {remainingQuestions.map((question, index) => (
              <button
                key={index + 1}
                onClick={() => onQuestionClick?.(question)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5',
                  'text-xs text-foreground',
                  'bg-muted/50 border border-border rounded-md',
                  'hover:bg-accent hover:border-primary/20',
                  'transition-all duration-200',
                  'cursor-pointer'
                )}
              >
                <MessageCircle className="h-3 w-3 flex-shrink-0" />
                <span className="text-left line-clamp-2">{question}</span>
              </button>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};
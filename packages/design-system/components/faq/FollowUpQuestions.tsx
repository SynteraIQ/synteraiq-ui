import React from 'react';
import { MessageCircle } from 'lucide-react';
import { cn } from '../../';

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
  if (!questions || questions.length === 0) {
    return null;
  }

  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-xs text-muted-foreground font-medium">{title}</p>
      <div className="flex flex-wrap gap-2">
        {questions.map((question, index) => (
          <button
            key={index}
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
    </div>
  );
};
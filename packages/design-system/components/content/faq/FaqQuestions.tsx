'use client';

import React, { useState } from 'react';
import { ChevronRight, ChevronDown, HelpCircle } from 'lucide-react';
import { cn } from '../../../utils';

export interface FaqQuestion {
  id: string;
  question: string;
  answer?: string;
  link?: string;
}

export interface FaqQuestionsProps {
  title?: string;
  questions: FaqQuestion[];
  onQuestionClick?: (question: FaqQuestion) => void;
  className?: string;
  showGetHelp?: boolean;
  onGetHelpClick?: () => void;
  collapsible?: boolean;
}

export const FaqQuestions: React.FC<FaqQuestionsProps> = ({
  title = 'Frequently Asked Questions:',
  questions,
  onQuestionClick,
  className,
  showGetHelp = true,
  onGetHelpClick,
  collapsible = true,
}) => {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const handleQuestionClick = (question: FaqQuestion) => {
    if (collapsible && question.answer) {
      toggleExpanded(question.id);
    }
    onQuestionClick?.(question);
  };

  return (
    <div className={cn('flex flex-col space-y-3', className)}>
      <h3 className="text-sm font-medium text-foreground">{title}</h3>

      <div className="space-y-2">
        {questions.map((question) => {
          const isExpanded = expandedItems.has(question.id);
          
          return (
            <div key={question.id} className="space-y-1">
              <button
                onClick={() => handleQuestionClick(question)}
                className="w-full text-left group hover:bg-accent/50 rounded-md p-2 transition-all duration-200"
              >
                <div className="flex items-start gap-2">
                  {collapsible && question.answer ? (
                    isExpanded ? (
                      <ChevronDown className="h-3 w-3 mt-0.5 text-muted-foreground group-hover:text-foreground transition-all duration-200" />
                    ) : (
                      <ChevronRight className="h-3 w-3 mt-0.5 text-muted-foreground group-hover:text-foreground transition-all duration-200" />
                    )
                  ) : (
                    <ChevronRight className="h-3 w-3 mt-0.5 text-muted-foreground group-hover:text-foreground transition-all duration-200" />
                  )}
                  <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors line-clamp-2">
                    {question.question}
                  </span>
                </div>
              </button>
              
              {/* Collapsible Answer */}
              {collapsible && question.answer && (
                <div
                  className={cn(
                    "overflow-hidden transition-all duration-200",
                    isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                  )}
                >
                  <div className="pl-7 pr-2 pb-2">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {question.answer}
                    </p>
                    {question.link && (
                      <a 
                        href={question.link} 
                        className="text-xs text-primary hover:underline mt-1 inline-block"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Learn more →
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showGetHelp && (
        <button
          onClick={onGetHelpClick}
          className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mt-2 p-2"
        >
          <HelpCircle className="h-4 w-4" />
          <span className="text-sm font-medium">Get Help ?</span>
        </button>
      )}
    </div>
  );
};
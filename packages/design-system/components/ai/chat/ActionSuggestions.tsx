import React from 'react';
import { cn } from '../../../utils/cn';

export interface ActionSuggestion {
  id: string;
  label: string;
  icon?: string;
  action: () => void;
  variant?: 'default' | 'primary' | 'secondary';
}

interface ActionSuggestionsProps {
  suggestions: ActionSuggestion[];
  title?: string;
  className?: string;
}

export function ActionSuggestions({ suggestions, title = "Try asking:", className }: ActionSuggestionsProps) {
  if (!suggestions?.length) return null;

  return (
    <div className={cn("space-y-2", className)}>
      {title && (
        <div className="text-xs text-muted-foreground">{title}</div>
      )}
      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion.id}
            onClick={suggestion.action}
            className={cn(
              "inline-flex items-center px-3 py-1.5 text-xs rounded-full border transition-all duration-200 shadow-sm hover:shadow-md",
              {
                "bg-background border-border hover:bg-muted/50 hover:border-primary/30": suggestion.variant === 'default' || !suggestion.variant,
                "bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 hover:border-primary/30 font-medium": suggestion.variant === 'primary',
                "bg-muted hover:bg-muted/80 border-border/50 hover:border-primary/30": suggestion.variant === 'secondary'
              }
            )}
          >
            {suggestion.icon && (
              <span className="text-muted-foreground mr-1">{suggestion.icon}</span>
            )}
            {suggestion.label}
          </button>
        ))}
      </div>
    </div>
  );
}
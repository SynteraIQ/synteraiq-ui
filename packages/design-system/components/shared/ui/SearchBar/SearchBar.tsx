import React from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '../../../../shadcn/input';
import { cn } from '../../../../utils';

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  showClearButton?: boolean;
  autoFocus?: boolean;
}

export const SearchBar = React.forwardRef<HTMLInputElement, SearchBarProps>(
  (
    {
      value,
      onChange,
      placeholder = 'Search...',
      className,
      inputClassName,
      showClearButton = true,
      autoFocus = false,
    },
    ref
  ) => {
    const handleClear = () => {
      onChange('');
    };

    return (
      <div className={cn('relative flex-1 min-w-0', className)}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={ref}
          type="text"
          placeholder={placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className={cn('pl-10 h-9', inputClassName)}
          autoFocus={autoFocus}
          readOnly={false}
          autoComplete="off"
        />
        {showClearButton && value && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }
);

SearchBar.displayName = 'SearchBar';

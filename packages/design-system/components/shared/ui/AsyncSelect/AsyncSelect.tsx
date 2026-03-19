import * as React from "react";
import { ChevronsUpDown, Loader2, Search, XCircle, Check } from "lucide-react";

import { Button } from "../Button/Button";
import { cn } from "../../../../utils";
import { Input, Popover, PopoverContent, PopoverTrigger } from "../../../../shadcn";
import type { SelectOption } from "../Select/Select";
import { useAsyncSearch } from "../../../../hooks/useAsyncSearch";

export interface AsyncSelectProps {
  /**
   * Current selected value.
   */
  value?: string;
  /**
   * Callback when an option is selected.
   */
  onValueChange?: (value: string, option?: SelectOption) => void;
  /**
   * Async function that returns selectable options for the provided query.
   */
  searchFn: (query: string) => Promise<SelectOption[]>;
  /**
   * Optional pre-loaded option representing the current selection.
   * Useful when editing existing records.
   */
  selectedOption?: SelectOption | null;
  /**
   * Placeholder text when no option is selected.
   */
  placeholder?: string;
  /**
   * Placeholder text for the search input.
   */
  searchPlaceholder?: string;
  /**
   * Message displayed before the user starts typing.
   */
  emptyStateText?: string;
  /**
   * Message displayed when no search results are found.
   */
  noResultsText?: string;
  /**
   * Custom renderer for option labels inside the dropdown.
   */
  renderOption?: (option: SelectOption) => React.ReactNode;
  /**
   * Custom renderer for the selected value displayed in the trigger button.
   */
  renderValue?: (option: SelectOption | null, value?: string) => React.ReactNode;
  /**
   * Whether the select can be cleared.
   * @default true
   */
  isClearable?: boolean;
  /**
   * Minimum query length before triggering search.
   * @default 0
   */
  minQueryLength?: number;
  /**
   * Debounce duration for search input.
   * @default 300
   */
  debounceMs?: number;
  /**
   * Disable the select.
   */
  disabled?: boolean;
  /**
   * Additional class name applied to the trigger button.
   */
  className?: string;
  /**
   * Additional class name applied to the popover content.
   */
  popoverClassName?: string;
  /**
   * Automatically focus the search input whenever the popover opens.
   * @default true
   */
  autoFocusSearch?: boolean;
  /**
   * Optional list of options shown when the dropdown opens (before user types).
   * Enables scrollable list without requiring search. When user types, search results replace this list.
   */
  initialOptions?: SelectOption[];
  /**
   * Optional ref to a container element (e.g. dialog content) to portal the dropdown into.
   * Use when AsyncSelect is inside a Dialog so the list can scroll (avoids body scroll lock).
   */
  popoverContainerRef?: React.RefObject<HTMLElement | null>;
}

export const AsyncSelect: React.FC<AsyncSelectProps> = ({
  value,
  onValueChange,
  searchFn,
  selectedOption = null,
  placeholder = "Select an option",
  searchPlaceholder = "Type to search...",
  emptyStateText = "Start typing to search",
  noResultsText = "No results found",
  renderOption,
  renderValue,
  isClearable = true,
  minQueryLength = 0,
  debounceMs = 300,
  disabled = false,
  className,
  popoverClassName,
  autoFocusSearch = true,
  initialOptions,
  popoverContainerRef,
}) => {
  const [open, setOpen] = React.useState(false);
  const [internalSelection, setInternalSelection] = React.useState<SelectOption | null>(
    selectedOption
  );
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const {
    query,
    setQuery,
    results,
    isLoading,
    error,
    hasSearched,
    refetch,
  } = useAsyncSearch<SelectOption>({
    searchFn,
    debounceMs,
    minQueryLength,
    enabled: open,
  });

  React.useEffect(() => {
    if (selectedOption) {
      setInternalSelection(selectedOption);
    } else if (!value) {
      setInternalSelection(null);
    }
  }, [selectedOption, value]);

  // Track if we've loaded initial results
  const hasLoadedInitial = React.useRef(false);

  React.useEffect(() => {
    if (open && autoFocusSearch) {
      const timeout = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timeout);
    }
    if (!open) {
      setQuery("");
      hasLoadedInitial.current = false;
    }
    return undefined;
  }, [open, autoFocusSearch, setQuery]);

  // Auto-load initial results when dropdown opens (only if no initialOptions, so user can scroll or search)
  React.useEffect(() => {
    if (open && minQueryLength === 0 && !hasLoadedInitial.current && !hasSearched && !(initialOptions?.length)) {
      hasLoadedInitial.current = true;
      void refetch();
    }
  }, [open, minQueryLength, hasSearched, refetch, initialOptions?.length]);

  const displayLabel = React.useMemo(() => {
    if (renderValue) {
      return renderValue(internalSelection, value);
    }
    if (internalSelection) {
      return internalSelection.label;
    }
    if (value) {
      return value;
    }
    return placeholder;
  }, [internalSelection, placeholder, renderValue, value]);

  const handleSelect = React.useCallback(
    (option: SelectOption) => {
      setInternalSelection(option);
      onValueChange?.(option.value, option);
      setOpen(false);
    },
    [onValueChange]
  );

  const handleClear = React.useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      setInternalSelection(null);
      onValueChange?.("");
    },
    [onValueChange]
  );

  const showStartTyping = query.length < minQueryLength;

  // When query is empty and we have initialOptions, show them so user can scroll; otherwise show search results
  const displayOptions =
    query.trim() === "" && initialOptions?.length
      ? initialOptions
      : results;

  return (
    <Popover open={open} onOpenChange={(next) => !disabled && setOpen(next)}>
      <PopoverTrigger asChild>
        <Button
          ref={triggerRef}
          type="button"
          variant="outline"
          className={cn(
            "w-full justify-between",
            !internalSelection && !value && "text-muted-foreground",
            className
          )}
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
        >
          <span className="truncate">{displayLabel}</span>
          <div className="flex items-center gap-1">
            {isClearable && (internalSelection || value) && (
              <XCircle
                className="h-4 w-4 text-muted-foreground hover:text-foreground"
                onClick={handleClear}
              />
            )}
            <ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          "z-[200] flex max-h-[min(70vh,22rem)] w-[var(--async-select-width)] flex-col overflow-hidden p-0 shadow-lg",
          popoverClassName
        )}
        align="start"
        sideOffset={6}
        collisionPadding={16}
        container={popoverContainerRef?.current ?? undefined}
        style={{
          width: triggerRef.current?.offsetWidth
            ? `${triggerRef.current.offsetWidth}px`
            : undefined,
        }}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-2 p-3">
          <div className="relative shrink-0">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="pl-8"
            />
            {query && (
              <button
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => setQuery("")}
              >
                <XCircle className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex shrink-0 flex-col overflow-hidden" style={{ height: 280 }}>
            {error ? (
              <div className="flex flex-col items-start gap-2 rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                <span>{error}</span>
                <Button size="sm" variant="outline" onClick={() => void refetch()}>
                  Retry
                </Button>
              </div>
            ) : showStartTyping ? (
              <div className="flex min-h-[120px] items-center justify-center rounded-md border border-dashed border-muted-foreground/30 px-3 py-6 text-sm text-muted-foreground">
                {minQueryLength > 0
                  ? `Type at least ${minQueryLength} character${minQueryLength > 1 ? "s" : ""} to search`
                  : emptyStateText}
              </div>
            ) : isLoading && !hasSearched && !(initialOptions?.length) ? (
              <div className="flex min-h-[120px] items-center justify-center text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                <span>Searching...</span>
              </div>
            ) : (
              <div
                className="h-[260px] min-h-[120px] overflow-y-auto overflow-x-hidden rounded-md border border-border/60 py-1 pr-1"
                role="listbox"
                aria-multiselectable={false}
                style={{ WebkitOverflowScrolling: "touch" }}
              >
                {isLoading && query.trim() !== "" && (
                  <div className="flex items-center gap-2 px-2 pb-2 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Updating results...
                  </div>
                )}
                {displayOptions.length === 0 ? (
                  <div className="flex items-center justify-center px-2 py-6 text-sm text-muted-foreground">
                    {noResultsText}
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    {displayOptions.map((option) => {
                      const isSelected =
                        (value && option.value === value) ||
                        internalSelection?.value === option.value;
                      return (
                        <button
                          type="button"
                          key={option.value}
                          onClick={() => handleSelect(option)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm transition-colors",
                            isSelected
                              ? "bg-primary/10 text-primary"
                              : "hover:bg-muted"
                          )}
                        >
                          <span className="truncate">
                            {renderOption ? renderOption(option) : option.label}
                          </span>
                          {isSelected && <Check className="h-4 w-4 flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

AsyncSelect.displayName = "AsyncSelect";


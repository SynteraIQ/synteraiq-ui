import React, { useState, useRef, useEffect } from "react";
import { Badge, Button, Input, ScrollArea, cn } from "../../..";
import { X, ChevronDown } from "lucide-react";

export interface AutocompleteProps {
  selectedValues: string[];
  maxSelected?: number;
  userInput: string;
  autocompleteSuggestions: string[];
  onRemove: (value: string) => void;
  onSelect: (value: string) => void;
  onRemoveAll: () => void;
  onInputChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  label?: string;
  required?: boolean;
}

export const Autocomplete = ({
  selectedValues = [],
  maxSelected,
  userInput = "",
  autocompleteSuggestions = [],
  onRemove,
  onSelect,
  onRemoveAll,
  onInputChange,
  placeholder = "Type to search...",
  disabled = false,
  label,
  required = false
}: AutocompleteProps) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const suggestionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const blurTimeoutRef = useRef<NodeJS.Timeout>();

  // Filter suggestions based on user input and already selected values
  const filteredSuggestions = autocompleteSuggestions.filter(
    suggestion =>
      suggestion.toLowerCase().includes(userInput.toLowerCase()) &&
      !selectedValues.includes(suggestion)
  );

  // Check if max selection reached
  const isMaxReached = maxSelected ? selectedValues.length >= maxSelected : false;

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    onInputChange(value);
    setActiveIndex(-1);
    // Show dropdown when typing if there's content to show
    const hasContent = filteredSuggestions.length > 0 || (value.trim() && !selectedValues.includes(value.trim()) && !isMaxReached);
    setOpen(hasContent);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    switch (e.key) {
      case 'Enter':
        e.preventDefault();
        if (activeIndex >= 0 && filteredSuggestions[activeIndex]) {
          handleSelectSuggestion(filteredSuggestions[activeIndex]);
        } else if (userInput.trim() && !selectedValues.includes(userInput.trim()) && !isMaxReached) {
          onSelect(userInput.trim());
          onInputChange("");
          setOpen(false);
        }
        break;

      case 'ArrowDown':
        e.preventDefault();
        if (!open && filteredSuggestions.length > 0) {
          setOpen(true);
        }
        setActiveIndex(prev =>
          prev < filteredSuggestions.length - 1 ? prev + 1 : prev
        );
        break;

      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(prev => prev > 0 ? prev - 1 : -1);
        break;

      case 'Escape':
        setOpen(false);
        setActiveIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  // Handle suggestion selection
  const handleSelectSuggestion = (suggestion: string) => {
    if (!isMaxReached) {
      onSelect(suggestion);
      onInputChange("");
      setActiveIndex(-1);
      // Keep dropdown open and refocus input for more selections
      setTimeout(() => {
        inputRef.current?.focus();
        // Keep dropdown open if there are still suggestions or if user might want to add more
        const hasMoreContent = filteredSuggestions.length > 1 || autocompleteSuggestions.length > selectedValues.length + 1;
        setOpen(hasMoreContent);
      }, 0);
    }
  };

  // Handle input focus
  const handleFocus = () => {
    // Clear any pending blur timeout
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
    }
    // Show dropdown if there's content to display
    const hasContent = filteredSuggestions.length > 0 || (userInput.trim() && !selectedValues.includes(userInput.trim()) && !isMaxReached);
    if (hasContent) {
      setOpen(true);
    }
  };

  // Handle input blur
  const handleBlur = () => {
    // Delay closing to allow for suggestion clicks
    blurTimeoutRef.current = setTimeout(() => {
      setOpen(false);
      setActiveIndex(-1);
    }, 150);
  };

  // Handle dropdown mouse down (prevents blur)
  const handleDropdownMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  // Handle add new item
  const handleAddNew = () => {
    if (userInput.trim() && !selectedValues.includes(userInput.trim()) && !isMaxReached) {
      onSelect(userInput.trim());
      onInputChange("");
      setOpen(false);
      setActiveIndex(-1);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  };

  // Handle individual remove
  const handleRemoveValue = (value: string) => {
    onRemove(value);
    inputRef.current?.focus();
  };

  // Scroll active suggestion into view
  useEffect(() => {
    if (activeIndex >= 0 && suggestionRefs.current[activeIndex]) {
      suggestionRefs.current[activeIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      });
    }
  }, [activeIndex]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="w-full">
      {label && (
        <label className="text-xs font-medium text-foreground mb-1.5 block">
          {label} {required && <span className="text-destructive">*</span>}
        </label>
      )}

      <div className="relative">
        {/* Selected values display */}
        {selectedValues.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {selectedValues.map((value) => (
              <Badge
                key={value}
                variant="secondary"
                className="text-xs px-2 py-0.5 pr-1 bg-primary/10 hover:bg-primary/15 transition-colors"
              >
                <span className="mr-1">{value}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveValue(value)}
                  disabled={disabled}
                  className="h-auto p-0.5 hover:bg-destructive/20 rounded-sm transition-colors"
                >
                  <X className="h-2.5 w-2.5" />
                </Button>
              </Badge>
            ))}

            {/* Remove all button */}
            {selectedValues.length > 1 && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRemoveAll}
                disabled={disabled}
                className="h-6 px-2 text-xs hover:bg-destructive/10 border-destructive/30 text-destructive"
              >
                Clear all
              </Button>
            )}
          </div>
        )}

        {/* Input with custom dropdown */}
        <div className="relative">
          <Input
            ref={inputRef}
            value={userInput}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={isMaxReached ? `Max ${maxSelected} items selected` : placeholder}
            disabled={disabled || isMaxReached}
            className={cn(
              "pr-8",
              open && "ring-2 ring-primary/20"
            )}
            aria-label={label}
            aria-expanded={open}
            aria-haspopup="listbox"
            role="combobox"
            aria-activedescendant={activeIndex >= 0 ? `suggestion-${activeIndex}` : undefined}
          />

          {/* Chevron icon */}
          {(filteredSuggestions.length > 0 || (userInput.trim() && !selectedValues.includes(userInput.trim()))) && (
            <ChevronDown
              className={cn(
                "absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-transform pointer-events-none",
                open && "rotate-180"
              )}
            />
          )}

          {/* Custom Dropdown */}
          {open && (filteredSuggestions.length > 0 || (userInput.trim() && !selectedValues.includes(userInput.trim()) && !isMaxReached)) && (
            <div
              ref={dropdownRef}
              onMouseDown={handleDropdownMouseDown}
              className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-md shadow-lg z-50 max-h-[300px] overflow-hidden"
            >
              {/* Suggestions header */}
              {filteredSuggestions.length > 0 && (
                <div className="flex items-center justify-between p-3 bg-muted/30 border-b border-border/50">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                    <span className="text-xs text-muted-foreground font-medium">
                      {filteredSuggestions.length} suggestion{filteredSuggestions.length !== 1 ? 's' : ''}
                      {maxSelected && (
                        <span className="ml-2">
                          ({selectedValues.length}/{maxSelected} selected)
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              )}

              {/* Suggestions list */}
              {filteredSuggestions.length > 0 && (
                <ScrollArea className="max-h-[200px]">
                  <div className="p-1" role="listbox">
                    {filteredSuggestions.map((suggestion, index) => (
                      <div
                        key={suggestion}
                        id={`suggestion-${index}`}
                        ref={(el) => {
                          suggestionRefs.current[index] = el;
                        }}
                        role="option"
                        aria-selected={index === activeIndex}
                        className={cn(
                          "flex items-center gap-2 rounded-md px-3 py-2 cursor-pointer transition-colors text-sm",
                          index === activeIndex
                            ? "bg-primary/15 text-primary"
                            : "hover:bg-muted"
                        )}
                        onClick={() => handleSelectSuggestion(suggestion)}
                      >
                        {suggestion}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}

              {/* Add new suggestion option */}
              {userInput.trim() &&
               !selectedValues.includes(userInput.trim()) &&
               !filteredSuggestions.some(s => s.toLowerCase() === userInput.toLowerCase()) &&
               !isMaxReached && (
                <>
                  {filteredSuggestions.length > 0 && <div className="border-t border-border/50" />}
                  <div className="p-2">
                    <div
                      role="option"
                      className={cn(
                        "flex items-center gap-2 rounded-md px-3 py-2 cursor-pointer transition-colors text-sm",
                        filteredSuggestions.length === 0 || activeIndex === -1
                          ? "bg-primary/15 text-primary"
                          : "hover:bg-muted"
                      )}
                      onClick={handleAddNew}
                    >
                      Add "{userInput}"
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Max selection info */}
        {maxSelected && (
          <div className="mt-1 text-xs text-muted-foreground">
            {selectedValues.length}/{maxSelected} items selected
            {isMaxReached && " (maximum reached)"}
          </div>
        )}
      </div>
    </div>
  );
};
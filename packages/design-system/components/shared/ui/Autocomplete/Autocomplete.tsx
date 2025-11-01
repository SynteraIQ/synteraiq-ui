'use client';

import React, { useState, useRef, useEffect } from "react";
import { Badge, Button, Input } from "..";
import { cn } from "../../../../utils";
import { X, ChevronDown } from "lucide-react";

export interface AutocompleteProps {
  selectedValues: string[];
  maxSelected?: number;
  maxShown?: number;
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
  className?: string;
}

export const Autocomplete = ({
  selectedValues = [],
  maxSelected,
  maxShown,
  userInput = "",
  autocompleteSuggestions = [],
  onRemove,
  onSelect,
  onRemoveAll,
  onInputChange,
  placeholder = "Type to search...",
  disabled = false,
  label,
  required = false,
  className
}: AutocompleteProps) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const suggestionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const blurTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Filter suggestions based on user input and already selected values
  const filteredSuggestions = autocompleteSuggestions.filter(
    suggestion =>
      suggestion.toLowerCase().includes(userInput.toLowerCase()) &&
      !selectedValues.includes(suggestion)
  );

  // Check if max selection reached
  const isMaxReached = maxSelected ? selectedValues.length >= maxSelected : false;

  // Calculate visible badges for input field
  const visibleBadges = maxShown ? selectedValues.slice(0, maxShown) : selectedValues;
  const hiddenCount = maxShown && selectedValues.length > maxShown ?
    selectedValues.length - maxShown : 0;

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    onInputChange(value);
    setActiveIndex(-1);
    // Show dropdown when typing if there's content to show or there are selected values
    const hasContent = filteredSuggestions.length > 0 ||
      (value.trim() && !selectedValues.includes(value.trim()) && !isMaxReached) ||
      selectedValues.length > 0;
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
        if (!open && (filteredSuggestions.length > 0 || selectedValues.length > 0)) {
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
        // Always keep open when there are selected values to manage
        setOpen(true);
      }, 0);
    }
  };

  // Handle input focus
  const handleFocus = () => {
    // Clear any pending blur timeout
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
    }
    // Show dropdown if there's content to display or there are selected values
    const hasContent = filteredSuggestions.length > 0 ||
      (userInput.trim() && !selectedValues.includes(userInput.trim()) && !isMaxReached) ||
      selectedValues.length > 0;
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
      setActiveIndex(-1);
      // Keep dropdown open for continued tag management
      setTimeout(() => {
        inputRef.current?.focus();
        // Always keep open when there are selected values to manage
        setOpen(true);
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
    <div className={cn("w-full", className)}>
      {label && (
        <label className="text-xs font-medium text-foreground mb-1.5 block">
          {label} {required && <span className="text-destructive">*</span>}
        </label>
      )}

      <div className="relative">
        {/* Input with badges inside */}
        <div className="relative">
          <div
            className={cn(
              "flex flex-wrap min-h-10 w-full items-center gap-1 rounded-md border border-input bg-background px-2 py-1 text-sm transition-colors",
              "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
              open && "ring-2 ring-primary/20",
              disabled && "cursor-not-allowed opacity-50",
              "hover:border-primary/50"
            )}
          >
            {/* Selected values as badges inside input (limited by maxShown) */}
            {visibleBadges.map((value) => (
              <Badge
                key={value}
                variant="secondary"
                className="text-xs px-1.5 py-0.5 bg-primary/10 hover:bg-primary/15 text-primary border-primary/20 flex items-center gap-1 transition-colors h-6 flex-shrink-0"
              >
                <span className="max-w-[100px] truncate">{value}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveValue(value)}
                  disabled={disabled}
                  className="h-auto p-0 hover:bg-destructive/20 rounded-full transition-colors w-3 h-3"
                >
                  <X className="h-2.5 w-2.5" />
                </Button>
              </Badge>
            ))}

            {/* Overflow indicator */}
            {hiddenCount > 0 && (
              <Badge
                variant="outline"
                className="text-xs px-1.5 py-0.5 text-muted-foreground border-muted-foreground/30 h-6 flex-shrink-0 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={handleFocus}
              >
                +{hiddenCount} more
              </Badge>
            )}


            {/* Actual input field */}
            <input
              ref={inputRef}
              value={userInput}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              placeholder={isMaxReached ? `Max ${maxSelected} selected` : (selectedValues.length > 0 ? "Add more..." : placeholder)}
              disabled={disabled || isMaxReached}
              className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed text-sm min-w-[80px]"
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
                  "h-4 w-4 text-muted-foreground transition-transform pointer-events-none flex-shrink-0",
                  open && "rotate-180"
                )}
              />
            )}
          </div>

          {/* Custom Dropdown */}
          {open && (filteredSuggestions.length > 0 || (userInput.trim() && !selectedValues.includes(userInput.trim()) && !isMaxReached) || selectedValues.length > 0) && (
            <div
              ref={dropdownRef}
              onMouseDown={handleDropdownMouseDown}
              className="absolute top-full left-0 right-0 mt-2 bg-popover border border-border rounded-lg shadow-lg z-50 backdrop-blur-sm"
            >
              {/* Suggestions header */}
              {(filteredSuggestions.length > 0 || selectedValues.length > 0) && (
                <div className="flex items-center justify-between px-3 py-2 bg-muted/20 border-b border-border/30">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <span className="text-xs text-muted-foreground font-medium">
                      {filteredSuggestions.length > 0 ? (
                        <>
                          {filteredSuggestions.length} suggestion{filteredSuggestions.length !== 1 ? 's' : ''}
                          {maxSelected && (
                            <span className="ml-2 text-primary">
                              ({selectedValues.length}/{maxSelected} selected)
                            </span>
                          )}
                        </>
                      ) : selectedValues.length > 0 ? (
                        <span className="text-primary">
                          {selectedValues.length} tag{selectedValues.length !== 1 ? 's' : ''} selected
                        </span>
                      ) : null}
                    </span>
                  </div>

                  {/* Clear button in header */}
                  {selectedValues.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onRemoveAll}
                      disabled={disabled}
                      className="h-6 px-2 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      Clear all
                    </Button>
                  )}
                </div>
              )}

              {/* Scrollable content area */}
              <div className="max-h-[400px] overflow-y-auto">
                {/* Selected tags section */}
                {selectedValues.length > 0 && (
                  <>
                    <div className="px-3 py-2 bg-primary/5 border-b border-primary/20">
                      <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                        Selected ({selectedValues.length})
                      </span>
                    </div>
                    <div className="p-3 bg-primary/5">
                      <div className="flex flex-wrap gap-1.5">
                        {selectedValues.map((value) => (
                          <Badge
                            key={`selected-${value}`}
                            variant="secondary"
                            className="text-xs px-2 py-1 bg-primary/15 hover:bg-primary/25 text-primary border-primary/30 flex items-center gap-1 transition-colors h-6"
                          >
                            <span className="max-w-[120px] truncate">{value}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveValue(value)}
                              disabled={disabled}
                              className="h-auto p-0 hover:bg-destructive/20 rounded-full transition-colors w-3 h-3 ml-1"
                            >
                              <X className="h-2.5 w-2.5 text-primary hover:text-destructive" />
                            </Button>
                          </Badge>
                        ))}
                      </div>
                    </div>
                    {filteredSuggestions.length > 0 && <div className="border-t border-border/50" />}
                  </>
                )}

                {/* Suggestions list */}
                {filteredSuggestions.length > 0 && (
                  <div className="p-1.5" role="listbox">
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
                          "flex items-center gap-2 rounded-md px-3 py-2.5 cursor-pointer transition-all duration-150 text-sm font-medium",
                          index === activeIndex
                            ? "bg-primary/10 text-primary shadow-sm border border-primary/20"
                            : "hover:bg-muted/70 text-foreground"
                        )}
                        onClick={() => handleSelectSuggestion(suggestion)}
                      >
                        <div className="h-1.5 w-1.5 rounded-full bg-primary/60" />
                        {suggestion}
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new suggestion option */}
                {userInput.trim() &&
                  !selectedValues.includes(userInput.trim()) &&
                  !filteredSuggestions.some(s => s.toLowerCase() === userInput.toLowerCase()) &&
                  !isMaxReached && (
                    <>
                      {filteredSuggestions.length > 0 && <div className="border-t border-border/30" />}
                      <div className="p-1.5">
                        <div
                          role="option"
                          className={cn(
                            "flex items-center gap-2 rounded-md px-3 py-2.5 cursor-pointer transition-all duration-150 text-sm font-medium",
                            filteredSuggestions.length === 0 || activeIndex === -1
                              ? "bg-success/10 text-success shadow-sm border border-success/20"
                              : "hover:bg-success/5 text-success/80"
                          )}
                          onClick={handleAddNew}
                        >
                          <div className="h-1.5 w-1.5 rounded-full bg-success" />
                          Add "{userInput}"
                        </div>
                      </div>
                    </>
                  )}
              </div>
            </div>
          )}
        </div>

        {/* Max selection info */}
        {maxSelected && (
          <div className="mt-2 text-xs text-muted-foreground flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className={cn(
                "h-2 w-2 rounded-full",
                isMaxReached ? "bg-warning" : "bg-success"
              )} />
              <span>
                {selectedValues.length}/{maxSelected} items selected
                {isMaxReached && " (maximum reached)"}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
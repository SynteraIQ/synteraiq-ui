'use client';

import React, { useMemo, useState, useRef } from 'react';
import { Send, Sparkles, CornerDownLeft, X } from 'lucide-react';
import { Button } from '../../../shared/ui';
import { Input } from '../../../shared/ui';
import { cn } from '../../../../utils/cn';
import { useIqPanel } from './IqPanelProvider';

interface IQPanelChatInputProps {
  className?: string;
}

export const IQPanelChatInput: React.FC<IQPanelChatInputProps> = ({
  className
}) => {

  const {
    sendMessage,
    getMatchedQuickActionFromInput,
    setIsShowingChat,
    handleActionExecution,
    appendMessage,
    inputPlaceholder,
    chatSuggestions,
    matchSuggestions,
    pendingQuote,
    clearQuotedMessage,
  } = useIqPanel();
  const [value, setValue] = useState('');
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const disabled = false; // TODO: Add loading state to context if needed

  const hasQuery = value.trim().length > 0;

  const defaultSuggestions = useMemo(
    () => chatSuggestions.slice(0, 4),
    [chatSuggestions]
  );

  const filteredSuggestions = useMemo(() => {
    if (!hasQuery) {
      return [];
    }
    return matchSuggestions(value).slice(0, 6);
  }, [hasQuery, matchSuggestions, value]);

  const formatQuote = (quote: string) => {
    return quote
      .split('\n')
      .map((line) => `> ${line}`)
      .join('\n');
  };

  const buildMessagePayload = (body: string) => {
    if (pendingQuote) {
      const quoteBlock = formatQuote(pendingQuote);
      return body ? `${quoteBlock}\n\n${body}` : quoteBlock;
    }
    return body;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (hasQuery && filteredSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightIndex((prev) => {
          if (filteredSuggestions.length === 0) return -1;
          const next = prev + 1;
          if (next >= filteredSuggestions.length) return 0;
          return next;
        });
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightIndex((prev) => {
          if (filteredSuggestions.length === 0) return -1;
          if (prev <= 0) return filteredSuggestions.length - 1;
          return prev - 1;
        });
        return;
      }
      if (e.key === 'Enter' && highlightIndex >= 0) {
        e.preventDefault();
        const selected = filteredSuggestions[highlightIndex];
        handleSuggestionClick(selected.prompt, selected.autoSend ?? false);
        return;
      }
      if (e.key === 'Tab' && highlightIndex >= 0) {
        e.preventDefault();
        const selected = filteredSuggestions[highlightIndex];
        handleSuggestionClick(selected.prompt, false);
        return;
      }
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if ((value.trim() || pendingQuote) && !disabled) {
        handleSend();
      }
    }
  };

  const handleSend = async (messageOverride?: string) => {
    const rawValue = messageOverride ?? value;
    const trimmedValue = rawValue.trim();
    const payload = buildMessagePayload(trimmedValue);

    if (!payload) {
      return;
    }

    const matchedQuickAction = trimmedValue
      ? getMatchedQuickActionFromInput(trimmedValue)
      : null;

    // pretends it's sending a message and executes the quick action logic
    if (matchedQuickAction) {
      setIsShowingChat(true);
      appendMessage(payload, 'user');
      setValue('');
      setHighlightIndex(-1);
      clearQuotedMessage();
      handleActionExecution(matchedQuickAction, false);
      return;
    }

    if (!disabled) {
      setIsShowingChat(true);
      sendMessage(payload);
      setValue('');
      setHighlightIndex(-1);
      clearQuotedMessage();
    }
  };

  const handleSuggestionClick = (prompt: string, autoSend?: boolean, metadata?: { id?: string }) => {
    if (metadata?.id) {
      // TODO: replace with telemetry hook / analytics event
      console.info('[chat-suggestion]', metadata.id);
    }
    if (autoSend) {
      handleSend(prompt);
      return;
    }
    setValue(prompt);
    setHighlightIndex(-1);
    setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(prompt.length, prompt.length);
    }, 0);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
    setHighlightIndex(-1);
  };


  return (
    <div className={cn("w-full space-y-2", className)}>
      {pendingQuote && (
        <div className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/40 px-3 py-2">
          <div className="flex-1">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">Quoted text</p>
            <p className="text-sm text-foreground whitespace-pre-wrap max-h-24 overflow-y-auto">
              {pendingQuote}
            </p>
          </div>
          <button
            type="button"
            onClick={clearQuotedMessage}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Remove quoted text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {!hasQuery && defaultSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {defaultSuggestions.map((suggestion) => (
            <button
              key={suggestion.id}
              type="button"
              onClick={() => handleSuggestionClick(suggestion.prompt, false, { id: suggestion.id })}
              className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <Sparkles className="h-3 w-3 text-primary" />
              {suggestion.title}
            </button>
          ))}
        </div>
      )}

      <div className="relative flex gap-2">
        {hasQuery && filteredSuggestions.length > 0 && (
          <div className="absolute bottom-full left-0 right-[3rem] mb-2 rounded-xl border border-border/70 bg-popover shadow-2xl max-h-60 overflow-y-auto z-20">
            {filteredSuggestions.map((suggestion, index) => (
              <button
                key={suggestion.id}
                type="button"
                onMouseEnter={() => setHighlightIndex(index)}
                onClick={() => handleSuggestionClick(suggestion.prompt, suggestion.autoSend, { id: suggestion.id })}
                className={cn(
                  "w-full text-left px-3 py-2 transition-colors",
                  index === highlightIndex ? "bg-muted" : "hover:bg-muted/70"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">{suggestion.title}</p>
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wide text-muted-foreground">
                    <CornerDownLeft className="h-3 w-3" />
                    Enter
                  </span>
                </div>
                {suggestion.description ? (
                  <p className="text-xs text-muted-foreground">{suggestion.description}</p>
                ) : (
                  <p className="text-xs text-muted-foreground truncate">{suggestion.prompt}</p>
                )}
              </button>
            ))}
          </div>
        )}

        <Input
          ref={inputRef}
          value={value}
          onChange={handleInputChange}
          placeholder={inputPlaceholder || 'Type your question...'}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className="flex-1"
        />
        <Button
          onClick={() => handleSend()}
          disabled={disabled || (!value.trim() && !pendingQuote)}
          size="icon"
          className={cn(
            "h-10 w-10 rounded-full",
            value.trim() && !disabled
              ? "bg-primary hover:bg-primary/90 text-primary-foreground"
              : "bg-muted text-muted-foreground cursor-not-allowed hover:bg-muted"
          )}
        >
          {disabled ? (
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
};

export default IQPanelChatInput;
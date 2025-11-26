'use client';

import React, { useMemo, useState, useRef } from 'react';
import { Send, Sparkles, CornerDownLeft, X, Plus, Trash2, History, HelpCircle } from 'lucide-react';
import { Button } from '../../../shared/ui';
import { Input } from '../../../shared/ui';
import { cn } from '../../../../utils/cn';
import { useIqPanel } from './IqPanelProvider';

// Slash commands configuration
interface SlashCommand {
  id: string;
  command: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const SLASH_COMMANDS: SlashCommand[] = [
  { id: 'new', command: '/new', title: 'New Chat', description: 'Start a new conversation', icon: <Plus className="w-4 h-4" /> },
  { id: 'clear', command: '/clear', title: 'Clear Chat', description: 'Clear current conversation', icon: <Trash2 className="w-4 h-4" /> },
  { id: 'history', command: '/history', title: 'Toggle History', description: 'Show or hide chat history', icon: <History className="w-4 h-4" /> },
  { id: 'help', command: '/help', title: 'Help', description: 'Show available commands', icon: <HelpCircle className="w-4 h-4" /> },
];

interface IQPanelChatInputProps {
  className?: string;
}

export const IQPanelChatInput: React.FC<IQPanelChatInputProps> = ({
  className
}) => {

  const {
    sendMessage,
    setIsShowingChat,
    inputPlaceholder,
    chatSuggestions,
    matchSuggestions,
    pendingQuote,
    clearQuotedMessage,
    startChatConversation,
    clearCurrentConversation,
  } = useIqPanel();
  const [value, setValue] = useState('');
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [slashCommandIndex, setSlashCommandIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const disabled = false; // TODO: Add loading state to context if needed

  // Check if input is a slash command
  const isSlashCommand = value.startsWith('/');
  const slashQuery = isSlashCommand ? value.toLowerCase() : '';

  // Filter slash commands based on input
  const filteredSlashCommands = useMemo(() => {
    if (!isSlashCommand) return [];
    if (slashQuery === '/') return SLASH_COMMANDS;
    return SLASH_COMMANDS.filter(cmd =>
      cmd.command.toLowerCase().startsWith(slashQuery) ||
      cmd.title.toLowerCase().includes(slashQuery.slice(1))
    );
  }, [isSlashCommand, slashQuery]);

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

  // Execute slash command
  const executeSlashCommand = React.useCallback(async (command: SlashCommand) => {
    setValue('');
    setSlashCommandIndex(-1);

    switch (command.id) {
      case 'new':
        startChatConversation();
        break;
      case 'clear':
        await clearCurrentConversation();
        break;
      case 'history':
        // History toggle is in the header - show a tip
        sendMessage('💡 **Tip:** Use the "Hide history" / "Show history" button in the chat header to toggle the conversation sidebar.');
        break;
      case 'help':
        // Show help as a message
        const helpText = SLASH_COMMANDS.map(cmd => `**${cmd.command}** - ${cmd.description}`).join('\n');
        sendMessage(`📝 **Available commands:**\n\n${helpText}\n\nType \`/\` to see all commands.`);
        break;
    }
  }, [startChatConversation, clearCurrentConversation, sendMessage]);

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
    // Handle slash commands
    if (isSlashCommand && filteredSlashCommands.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSlashCommandIndex((prev) => {
          const next = prev + 1;
          if (next >= filteredSlashCommands.length) return 0;
          return next;
        });
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSlashCommandIndex((prev) => {
          if (prev <= 0) return filteredSlashCommands.length - 1;
          return prev - 1;
        });
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const selectedIndex = slashCommandIndex >= 0 ? slashCommandIndex : 0;
        const selected = filteredSlashCommands[selectedIndex];
        if (selected) {
          executeSlashCommand(selected);
        }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setValue('');
        setSlashCommandIndex(-1);
        return;
      }
      if (e.key === 'Tab' && filteredSlashCommands.length > 0) {
        e.preventDefault();
        const selectedIndex = slashCommandIndex >= 0 ? slashCommandIndex : 0;
        const selected = filteredSlashCommands[selectedIndex];
        if (selected) {
          setValue(selected.command + ' ');
        }
        return;
      }
    }

    // Handle regular suggestions
    if (hasQuery && !isSlashCommand && filteredSuggestions.length > 0) {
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
      if ((value.trim() || pendingQuote) && !disabled && !isSlashCommand) {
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
    setSlashCommandIndex(-1);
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
        {/* Slash Command Palette */}
        {isSlashCommand && filteredSlashCommands.length > 0 && (
          <div className="absolute bottom-full left-0 right-[3rem] mb-2 rounded-xl border border-border/70 bg-popover shadow-2xl max-h-60 overflow-y-auto z-20">
            <div className="px-3 py-2 border-b border-border/50">
              <p className="text-xs font-medium text-muted-foreground">Commands</p>
            </div>
            {filteredSlashCommands.map((command, index) => (
              <button
                key={command.id}
                type="button"
                onMouseEnter={() => setSlashCommandIndex(index)}
                onClick={() => executeSlashCommand(command)}
                className={cn(
                  "w-full text-left px-3 py-2 transition-colors flex items-center gap-3",
                  index === slashCommandIndex ? "bg-muted" : "hover:bg-muted/70"
                )}
              >
                <span className="text-muted-foreground">{command.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{command.title}</p>
                    <code className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{command.command}</code>
                  </div>
                  <p className="text-xs text-muted-foreground">{command.description}</p>
                </div>
              </button>
            ))}
            <div className="px-3 py-2 border-t border-border/50 flex items-center gap-4 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><CornerDownLeft className="h-3 w-3" /> select</span>
              <span>↑↓ navigate</span>
              <span>esc dismiss</span>
            </div>
          </div>
        )}

        {/* Regular Suggestions */}
        {hasQuery && !isSlashCommand && filteredSuggestions.length > 0 && (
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
          placeholder={inputPlaceholder || 'Type your question or / for commands...'}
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
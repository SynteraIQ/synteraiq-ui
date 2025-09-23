'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Card,
  Input,
  Button,
  Badge,
  ScrollArea,
  cn
} from '@synteraiq/design-system';
import {
  Send,
  Sparkles,
  TrendingUp,
  AlertCircle,
  Building2,
  FileText,
  RefreshCw
} from 'lucide-react';
import { useBudgetChat, type ChatMessage } from '../hooks/use-budget-chat';
import ReactMarkdown from 'react-markdown';

interface BudgetChatProps {
  className?: string;
  onActionClick?: (action: string, payload?: any) => void;
}

export function BudgetChat({ className, onActionClick }: BudgetChatProps) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const {
    messages,
    isProcessing,
    processQuery,
    handleAction,
    clearChat,
    addSystemMessage
  } = useBudgetChat();

  // Quick query suggestions
  const suggestions = [
    { icon: <TrendingUp className="h-3 w-3" />, text: "What's my budget status?" },
    { icon: <Building2 className="h-3 w-3" />, text: "Which departments are overspending?" },
    { icon: <AlertCircle className="h-3 w-3" />, text: "Any budget alerts?" },
    { icon: <FileText className="h-3 w-3" />, text: "Show spending trends" },
  ];

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      addSystemMessage(
        "👋 Hello! I'm your Budget Assistant. I can help you understand your budget status, track spending trends, and get insights. How can I help you today?"
      );
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      processQuery(input.trim());
      setInput('');
    }
  };

  const handleSuggestionClick = (text: string) => {
    if (!isProcessing) {
      processQuery(text);
    }
  };

  const handleActionClick = (action: string, payload?: any) => {
    if (onActionClick) {
      onActionClick(action, payload);
    } else {
      handleAction(action, payload);
    }
  };

  const renderMessage = (message: ChatMessage) => {
    const isUser = message.type === 'user';
    const isError = message.type === 'error';
    const isSystem = message.type === 'system';

    return (
      <div
        key={message.id}
        className={cn(
          'flex gap-3 px-4 py-3',
          isUser && 'justify-end',
          isSystem && 'justify-center'
        )}
      >
        {!isUser && !isSystem && (
          <div className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full',
            isError ? 'bg-destructive/10' : 'bg-primary/10'
          )}>
            {isError ? (
              <AlertCircle className="h-4 w-4 text-destructive" />
            ) : (
              <Sparkles className="h-4 w-4 text-primary" />
            )}
          </div>
        )}

        <div className={cn(
          'flex-1 space-y-2',
          isUser && 'max-w-[80%]',
          isSystem && 'max-w-[90%]'
        )}>
          <div className={cn(
            'rounded-lg px-3 py-2',
            isUser && 'bg-primary text-primary-foreground ml-auto',
            isError && 'bg-destructive/10 text-destructive',
            isSystem && 'bg-muted/50 text-muted-foreground text-center text-sm',
            !isUser && !isError && !isSystem && 'bg-muted/30'
          )}>
            {message.type === 'assistant' ? (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown
                  components={{
                    p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                    ul: ({ children }) => <ul className="list-disc pl-4 space-y-1">{children}</ul>,
                    strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                    em: ({ children }) => <em className="italic text-muted-foreground">{children}</em>,
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm">{message.content}</p>
            )}
          </div>

          {/* Action buttons */}
          {message.actions && message.actions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {message.actions.map((action, idx) => (
                <Button
                  key={idx}
                  size="sm"
                  variant="outline"
                  onClick={() => handleActionClick(action.action, action.payload)}
                  className="text-xs"
                >
                  {action.label}
                </Button>
              ))}
            </div>
          )}

          {/* Timestamp */}
          {!isSystem && (
            <p className={cn(
              'text-[10px] text-muted-foreground',
              isUser && 'text-right'
            )}>
              {new Date(message.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <Card className={cn('flex flex-col h-full', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <h3 className="font-semibold text-sm">Budget Assistant</h3>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={clearChat}
          disabled={messages.length === 0 || isProcessing}
        >
          <RefreshCw className="h-3 w-3" />
        </Button>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-2">
        <div className="space-y-4 py-4">
          {messages.map(renderMessage)}

          {isProcessing && (
            <div className="flex gap-3 px-4 py-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <Sparkles className="h-4 w-4 text-primary animate-pulse" />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <span className="h-2 w-2 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 bg-primary/60 rounded-full animate-bounce" />
                </div>
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="px-4 py-2 border-t border-b bg-muted/20">
          <p className="text-xs text-muted-foreground mb-2">Quick questions:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion, idx) => (
              <Button
                key={idx}
                size="sm"
                variant="outline"
                onClick={() => handleSuggestionClick(suggestion.text)}
                disabled={isProcessing}
                className="text-xs h-7"
              >
                {suggestion.icon}
                {suggestion.text}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about budget, spending, or trends..."
            disabled={isProcessing}
            className="flex-1"
          />
          <Button
            type="submit"
            size="sm"
            disabled={!input.trim() || isProcessing}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </Card>
  );
}
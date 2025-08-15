'use client';

import { Bot, Plus, Send, Upload, User, Users, X } from 'lucide-react';
import React from 'react';
import {
  Badge,
  Button, DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '..';
import { cn } from "../../utils";
import { ChatAgent, Message, SuggestedTopic } from './chat.types';

export interface ChatInputProps {
  onSendMessage: (message: string) => Promise<void>;
  availableModels: string[]
  isLoading?: boolean;
  placeholder?: string;
  className?: string;
  appendMockMessage: (message: string | React.ReactNode, role?: 'user' | 'bot') => void;
  setIsLoading: (loading: boolean) => void;
  agents: ChatAgent[];
  selectedAgent: ChatAgent | undefined;
  setSelectedAgent: (agent: ChatAgent | undefined) => void;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  messages: Message[];
}

export function ChatInput({
  onSendMessage,
  availableModels,
  isLoading = false,
  placeholder = "Type your message...",
  className,
  selectedAgent,
  agents,
  setSelectedAgent,
  selectedModel,
  setSelectedModel,
  messages,
  appendMockMessage,
  setIsLoading
}: ChatInputProps) {
  const [message, setMessage] = React.useState('');
  const [isSending, setIsSending] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isSending || isLoading) return;

    setIsSending(true);
    try {
      await onSendMessage(message.trim());
      setMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const handleSuggestedTopicClick = async (topic: SuggestedTopic) => {
    if (topic.mockResponse) {
      appendMockMessage(topic.title, 'user');
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsLoading(false);
      appendMockMessage(topic.mockResponse);
    }

    if (topic.onClick) {
      topic.onClick();
    }
  };

  return (
    <div className={cn("p-4 space-y-3", className)}>
      {selectedAgent?.suggestedTopics && selectedAgent.suggestedTopics.length > 0 && (
        <div className="w-full max-w-2xl space-y-2 px-4 mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {messages.length === 0 && selectedAgent.suggestedTopics.map((topic, index) => (
              <button
                key={index}
                onClick={() => {
                  handleSuggestedTopicClick(topic);
                }}
                className="flex items-center gap-3 p-3 text-left rounded-lg border border-border hover:border-primary hover:bg-muted transition-colors"
              >
                {topic.icon && (
                  <div className="flex-shrink-0 mt-0.5 text-muted-foreground">
                    {topic.icon}
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{topic.title}</p>
                  {topic.description && (
                    <p className="text-xs text-muted-foreground mt-1">{topic.description}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit} className="relative">
        <div className={cn(
          "bg-card rounded-[32px] border border-border transition-all relative",
          selectedAgent ? "pb-10" : ""
        )}>
          <div className="flex items-center gap-2 px-3 py-2">


            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground"
                >
                  <Plus className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56 bg-popover border-border text-popover-foreground">
                <DropdownMenuItem className="hover:bg-muted focus:bg-muted cursor-pointer" >
                  <Upload className="h-5 w-5 mr-2 text-muted-foreground" size={10} />
                  Upload file
                </DropdownMenuItem>
                {/* First two agents */}
                {agents.slice(0, 2).map((agent, index) => (
                  <DropdownMenuItem
                    key={index}
                    className="hover:bg-muted focus:bg-muted cursor-pointer"
                    onClick={() => {
                      setSelectedAgent(agent);
                    }}
                  >
                    <Bot className="h-5 w-5 mr-2 text-muted-foreground" size={10} />
                    {agent.name}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="hover:bg-muted focus:bg-muted cursor-pointer">
                    More Agents
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="bg-popover border-border">
                    {agents?.length > 2 ? agents.slice(2).map((agent, index) => (
                      <DropdownMenuItem
                        key={index}
                        className="hover:bg-muted focus:bg-muted cursor-pointer"
                        onClick={() => {
                          setSelectedAgent(agent);
                        }}
                      >
                        <Bot className="h-5 w-5 mr-2 text-muted-foreground" size={10} />
                        {agent.name}
                      </DropdownMenuItem>
                    )) : (
                      <DropdownMenuItem
                        className="hover:bg-muted focus:bg-muted cursor-pointer"
                      >
                        No more agents available
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuContent>
            </DropdownMenu>

            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={isSending || isLoading}
              className="flex-1 bg-transparent text-foreground placeholder-muted-foreground outline-none text-sm"
            />

            {/* Model selector dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  {selectedModel}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-popover border-border text-popover-foreground">
                {availableModels.map((model) => (
                  <DropdownMenuItem
                    key={model}
                    className="hover:bg-muted focus:bg-muted cursor-pointer text-sm"
                    onClick={() => setSelectedModel(model)}
                  >
                    {model}
                    {model === selectedModel && <span className="ml-2">✓</span>}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>

            </DropdownMenu>

            <Button
              type="submit"
              disabled={!message.trim() || isSending || isLoading}
              variant="ghost"
              size="icon"
              className={cn(
                "h-8 w-8 rounded-full",
                message.trim() && !isSending && !isLoading
                  ? "bg-primary hover:bg-primary/90 text-primary-foreground"
                  : "bg-muted text-muted-foreground cursor-not-allowed hover:bg-muted"
              )}
            >
              {isSending ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* Agent badge - shows when agent is selected */}
          {selectedAgent && (
            <div className="absolute bottom-2 left-3 flex items-center gap-2">
              <Badge
                variant="secondary"

                className="flex items-center gap-1.5 px-2 py-1 text-xs"
              >
                {selectedAgent.styling?.icon || <Bot className="h-3 w-3" />}
                <span>{selectedAgent.name}</span>
                <button
                  type="button"
                  onClick={() => setSelectedAgent(undefined)}
                  className="ml-1 hover:opacity-70 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
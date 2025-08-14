'use client';

import { Bot, Plus, Send, Upload, User } from 'lucide-react';
import React from 'react';
import {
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
import { ChatAgent, Message, OneTapAction, SuggestedTopic } from './chat.types';

export interface ChatInputProps {
  onSendMessage: (message: string) => Promise<void>;
  isLoading?: boolean;
  placeholder?: string;
  className?: string;
  oneTapActions?: OneTapAction[];
  appendMockMessage: (message: string | React.ReactNode, role?: 'user' | 'bot') => void;
  setIsLoading: (loading: boolean) => void;
  agent: ChatAgent;
  messages: Message[];
}

export function ChatInput({
  onSendMessage,
  isLoading = false,
  placeholder = "Type your message...",
  className,
  agent,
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
     if(topic.mockResponse){
      appendMockMessage(topic.title, 'user');
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsLoading(false);
      appendMockMessage(topic.mockResponse);
     }
  
     if(topic.onClick){
      topic.onClick();
     }
    };

  return (
    <div className={cn("p-4 space-y-3", className)}>
      {agent.suggestedTopics && agent.suggestedTopics.length > 0 && (
            <div className="w-full max-w-2xl space-y-2 px-4 mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {messages.length === 0 && agent.suggestedTopics.map((topic, index) => (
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
        <div className="flex items-center gap-2 bg-card rounded-[32px] px-3 py-2 border border-border">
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
              <DropdownMenuItem className="hover:bg-muted focus:bg-muted cursor-pointer">
                <Bot className="h-5 w-5 mr-2 text-muted-foreground" size={10} />
                Proposal Agent
              </DropdownMenuItem>
              <DropdownMenuItem className="hover:bg-muted focus:bg-muted cursor-pointer">
                <Bot className="h-5 w-5 mr-2 text-muted-foreground" size={10} />
                Approval Agent
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="hover:bg-muted focus:bg-muted cursor-pointer">
                  More Agents
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="bg-popover border-border">
                  <DropdownMenuItem className="hover:bg-muted focus:bg-muted cursor-pointer">
                    Budget
                  </DropdownMenuItem>
                  <DropdownMenuItem className="hover:bg-muted focus:bg-muted cursor-pointer">
                    Compliance
                  </DropdownMenuItem>
                  <DropdownMenuItem className="hover:bg-muted focus:bg-muted cursor-pointer">
                    Analytics
                  </DropdownMenuItem>
                  <DropdownMenuItem className="hover:bg-muted focus:bg-muted cursor-pointer">
                    Vendor
                  </DropdownMenuItem>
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
      </form>
    </div>
  );
}
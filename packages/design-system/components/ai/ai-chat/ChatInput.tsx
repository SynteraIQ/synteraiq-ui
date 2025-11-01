'use client';

import { Bot, Plus, Send, Upload, X } from 'lucide-react';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
} from '../../shared/ui';
import { cn } from "../../../utils";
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
    // Mock responses disabled - all suggestions now go through real API
    // if (topic.mockResponse) {
    //   appendMockMessage(topic.title, 'user');
    //   setIsLoading(true);
    //   await new Promise(resolve => setTimeout(resolve, 1000));
    //   setIsLoading(false);
    //   appendMockMessage(topic.mockResponse);
    // }

    if (topic.onClick) {
      topic.onClick();
    }
  };

  return (
    <div className={cn("p-4 space-y-3", className)}>
      <AnimatePresence>
        {selectedAgent?.suggestedTopics && selectedAgent.suggestedTopics.length > 0 && messages.length === 0 && (
          <motion.div 
            className="w-full max-w-2xl space-y-2 px-4 mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {selectedAgent.suggestedTopics.map((topic, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ 
                    duration: 0.4,
                    delay: index * 0.1,
                    ease: [0.23, 1, 0.32, 1]
                  }}
                  whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    handleSuggestedTopicClick(topic);
                  }}
                  className="flex items-center gap-3 p-3 text-left rounded-lg border border-border hover:border-primary hover:bg-muted transition-colors"
                >
                  {topic.icon && (
                    <motion.div 
                      className="flex-shrink-0 mt-0.5 text-muted-foreground"
                      initial={{ rotate: -180, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      transition={{ duration: 0.5, delay: index * 0.1 + 0.2 }}
                    >
                      {topic.icon}
                    </motion.div>
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{topic.title}</p>
                    {topic.description && (
                      <p className="text-xs text-muted-foreground mt-1">{topic.description}</p>
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <form onSubmit={handleSubmit} className="relative">
        <div className={cn(
          messages.length === 0 
            ? "bg-white rounded-xl border border-gray-200 shadow-sm hover:border-gray-300 transition-all p-4" 
            : "bg-card rounded-[32px] border border-border transition-[padding,height] duration-200 ease-in-out",
          selectedAgent && messages.length > 0 ? "pt-3 pb-2.5 px-3" : messages.length > 0 ? "py-2 px-3" : ""
        )}>
          {/* Main input row */}
          <div className="flex items-end gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 focus-visible:ring-0 focus-visible:ring-offset-0 flex-shrink-0 mb-1"
                >
                  <Plus className="h-4 w-4" />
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

            {messages.length === 0 ? (
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Message SynteraIQ AI"
                disabled={isSending || isLoading}
                className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 outline-none text-base resize-none min-h-[80px]"
                rows={3}
              />
            ) : (
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                disabled={isSending || isLoading}
                className="flex-1 bg-transparent text-foreground placeholder-muted-foreground outline-none text-sm"
              />
            )}

            {/* Show model selector and send button here only when no agent is selected */}
            {!selectedAgent && (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "h-7 px-2 text-xs text-muted-foreground hover:text-foreground",
                        messages.length === 0 && "mb-1"
                      )}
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
              </>
            )}
          </div>

          {/* Bottom row - Agent badge and actions when agent is selected */}
          {selectedAgent && (
            <div className="flex items-center justify-between pt-2 animate-fade-in">
              {/* Agent badge on the left */}
              <Badge
                variant="secondary"
                className="flex items-center gap-1 px-2 py-0.5 text-xs h-8"
              >
                {selectedAgent.styling?.icon || <Bot className="h-3 w-3" />}
                <span className="font-medium">{selectedAgent.name}</span>
                <button
                  type="button"
                  onClick={() => setSelectedAgent(undefined)}
                  className="ml-0.5 hover:opacity-70 transition-opacity"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>

              {/* Model selector and send button on the right */}
              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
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
                    "h-7 w-7 rounded-full",
                    message.trim() && !isSending && !isLoading
                      ? "bg-primary hover:bg-primary/90 text-primary-foreground"
                      : "bg-muted text-muted-foreground cursor-not-allowed hover:bg-muted"
                  )}
                >
                  {isSending ? (
                    <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
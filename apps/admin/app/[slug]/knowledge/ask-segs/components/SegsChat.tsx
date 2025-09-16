'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, Button, Input, ScrollArea } from '@synteraiq/design-system';
import { Send, Loader2 } from 'lucide-react';
import { useMutateAskDocuments } from '@/src/features/knowledge/api/useMutateAskQuestion';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  reference?: string;
}

interface SegsChatProps {
  selectedTopics?: string[];
  documentIds?: string[];
}

export function SegsChat({ selectedTopics = [], documentIds = [] }: SegsChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const askDocumentsMutation = useMutateAskDocuments();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Handle sending a message
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;
    
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputValue,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    
    try {
      // If we have document IDs, use the mutation, otherwise simulate response
      if (documentIds.length > 0) {
        const response = await askDocumentsMutation.mutateAsync({
          question: inputValue,
          document_ids: documentIds,
          context: {
            user_role: "user",
            current_task: "segs_query",
            selected_topics: selectedTopics
          },
          max_results: 5
        });
        
        const assistantMessage: Message = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: response.answer,
          timestamp: new Date().toISOString(),
          reference: response.sources?.[0]?.title 
            ? `Ref: ${response.sources[0].excerpt}`
            : undefined
        };
        
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        // Simulated response for demo purposes
        setTimeout(() => {
          const assistantMessage: Message = {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: 'A hot work permit is required for any activities involving heat or flames, such as welding or cutting.',
            timestamp: new Date().toISOString(),
            reference: 'Ref: Page 50 of Maintenance Manual AGL System'
          };
          
          setMessages(prev => [...prev, assistantMessage]);
          setIsLoading(false);
        }, 1000);
      }
    } catch (error) {
      console.error('Failed to get response:', error);
      
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b bg-background">
        <h2 className="text-lg font-semibold text-foreground text-center">Ask SEGS</h2>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Question Display */}
        {messages.length > 0 && messages[messages.length - 2]?.role === 'user' && (
          <div className="px-6 py-4 border-b">
            <div className="bg-muted/30 rounded-lg px-4 py-3">
              <p className="text-sm font-medium">{messages[messages.length - 2].content}</p>
            </div>
          </div>
        )}

        {/* Answer Display */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-auto px-6 py-4"
        >
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground text-sm">
                Ask any question about AGL systems, procedures, or maintenance
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.filter(m => m.role === 'assistant').map((message) => (
                <div key={message.id} className="space-y-2">
                  {isLoading && message === messages[messages.length - 1] ? (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm">Searching knowledge base...</span>
                    </div>
                  ) : (
                    <>
                      <Card className="p-4 bg-accent/10 border-accent/20">
                        <p className="text-sm leading-relaxed">{message.content}</p>
                      </Card>
                      {message.reference && (
                        <p className="text-xs text-muted-foreground italic px-1">
                          {message.reference}
                        </p>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t bg-background px-6 py-4">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your question here..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            size="default"
            className="px-6"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Ask
                <Send className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
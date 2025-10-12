'use client';

import { useState, useEffect } from 'react';
import { Card, Button, Input, Badge, ScrollArea, ChatMessages, ChatInput, useSpeechToText, cn } from '@synteraiq/design-system';
import { MessageSquare, Send, Sparkles, FileText, Files, Database, PanelLeftClose, PanelLeftOpen, Mic, MicOff } from 'lucide-react';
import { useMutateAskDocuments } from '@/src/features/knowledge/api/useMutateAskQuestion';
import { ChatHistorySidebar, type ChatHistory } from './ChatHistorySidebar';
import { VoiceInputBar } from '@/src/features/chat/ui/VoiceInputBar/VoiceInputBar';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  metadata?: any;
}

interface Document {
  id: string;
  title: string;
  [key: string]: any;
}

interface MultiDocumentAIChatProps {
  documents: Document[];
  initialQuestion?: string;
  quickActions?: Array<{
    id: string;
    label: string;
    userPrompt: string;
  }>;
}

export function MultiDocumentAIChat({
  documents,
  initialQuestion = '',
  quickActions = []
}: MultiDocumentAIChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | undefined>();
  const [isListening, setIsListening] = useState(false);

  const askDocumentsMutation = useMutateAskDocuments();

  // Voice input hook
  const {
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    selectedLanguage,
    updateLanguage,
    languages,
  } = useSpeechToText();

  // Extract document IDs
  const documentIds = documents.map(doc => doc.id);
  const documentCount = documents.length;

  // Initialize with welcome message
  useEffect(() => {
    const welcomeMessage: Message = {
      id: 'welcome',
      role: 'assistant',
      content: `Hello! I'm ready to help you understand these ${documentCount} documents. I can compare them, find common themes, or answer any questions you have about their content.`,
      timestamp: new Date().toISOString()
    };
    setMessages([welcomeMessage]);

    // If there's an initial question, send it automatically
    if (initialQuestion) {
      setTimeout(() => {
        handleSendMessage(initialQuestion);
      }, 500);
    }
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    // Find the scrollable element within ScrollArea
    const scrollElement = document.querySelector('[data-radix-scroll-area-viewport]');
    if (scrollElement) {
      scrollElement.scrollTop = scrollElement.scrollHeight;
    }
  }, [messages]);

  // Sync transcript with input value
  useEffect(() => {
    if (transcript && isListening) {
      setInputValue(transcript);
    }
  }, [transcript, isListening]);

  // Handle history selection
  const handleHistorySelect = (history: ChatHistory) => {
    setMessages(history.messages);
    setCurrentHistoryId(history.id);
  };

  // Handle sidebar toggle
  const handleSidebarToggle = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Handle sending a message
  const handleSendMessage = async (message: string) => {
    if (!message.trim() || isLoading) return;

    // Stop listening if active
    if (isListening) {
      stopListening();
      setIsListening(false);
      resetTranscript();
    }

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      console.log('Sending question to documents:', documentIds);

      const response = await askDocumentsMutation.mutateAsync({
        question: message,
        document_ids: documentIds,
        context: {
          user_role: "user",
          current_task: "multi_document_analysis",
          document_count: documentCount
        },
        max_results: 10 // More results for multiple documents
      });

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.answer,
        timestamp: new Date().toISOString(),
        metadata: {
          sources: response.sources,
          citations: response.citations,
          confidence: response.confidence,
          response_time: response.response_time
        }
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Failed to get response:', error);

      // Extract error message
      let errorContent = 'Sorry, I encountered an error while processing your question.';
      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('404')) {
          errorContent = 'Some documents have not been processed yet. Please ensure all documents are processed before asking questions.';
        } else if (error.message.includes('500')) {
          errorContent = 'Server error occurred. Please ensure all documents are processed and try again.';
        } else {
          errorContent = `Error: ${error.message}`;
        }
      }

      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: errorContent,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Default quick actions for multi-document analysis
  const defaultQuickActions = [
    {
      id: 'compare',
      label: 'Compare Documents',
      userPrompt: 'Compare and highlight the key differences between these documents'
    },
    {
      id: 'summarize',
      label: 'Summarize All',
      userPrompt: 'Provide a comprehensive summary of all the documents'
    },
    {
      id: 'common',
      label: 'Common Themes',
      userPrompt: 'What are the common themes and patterns across all documents?'
    },
    {
      id: 'insights',
      label: 'Key Insights',
      userPrompt: 'What are the most important insights from analyzing all these documents together?'
    }
  ];

  const actions = quickActions.length > 0 ? quickActions : defaultQuickActions;

  return (
    <div className="flex h-full">
      {/* Left Sidebar - Chat History */}
      <ChatHistorySidebar
        isOpen={isSidebarOpen}
        onToggle={handleSidebarToggle}
        onSelectHistory={handleHistorySelect}
        currentHistoryId={currentHistoryId}
        isMultiDocument={true}
      />

      {/* Main Chat Area */}
      <div className="flex flex-col flex-1">
        {/* Header */}
        <div className="px-4 py-3 border-b bg-background">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {!isSidebarOpen && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSidebarToggle}
                  className="h-7 w-7 p-0"
                >
                  <PanelLeftOpen className="h-4 w-4" />
                </Button>
              )}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Files className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-semibold text-foreground">Multi-Document Assistant</h2>
                </div>
                <p className="text-xs text-muted-foreground">
                  Analyzing {documentCount} documents
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="text-xs">
              <Database className="h-3 w-3 mr-1" />
              {documentCount} docs
            </Badge>
          </div>
        </div>

        {/* Document List Summary */}
        <div className="px-4 py-3 border-b bg-muted/20">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground mb-2">Documents in scope:</p>
            <div className="flex flex-wrap gap-1">
              {documents.slice(0, 5).map((doc) => (
                <Badge key={doc.id} variant="outline" className="text-xs h-5 px-1.5">
                  <FileText className="h-3 w-3 mr-0.5" />
                  <span className="truncate max-w-[120px]">{doc.title}</span>
                </Badge>
              ))}
              {documents.length > 5 && (
                <Badge variant="outline" className="text-xs h-5 px-1.5">
                  +{documents.length - 5} more
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-4 py-3 border-b">
          <p className="text-xs font-medium text-muted-foreground mb-2">Quick Actions</p>
          <div className="flex flex-wrap gap-1.5">
            {actions.map((action) => (
              <Button
                key={action.id}
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs"
                onClick={() => handleSendMessage(action.userPrompt)}
                disabled={isLoading}
              >
                <Sparkles className="h-3 w-3 mr-1" />
                {action.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-4 py-3">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-3 py-2 ${message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                      }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    {message.metadata?.citations && message.metadata.citations.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-white/20">
                        <p className="text-xs opacity-80 mb-1">Sources:</p>
                        <div className="space-y-0.5">
                          {message.metadata.citations.slice(0, 3).map((citation: any, idx: number) => (
                            <p key={idx} className="text-xs opacity-70">
                              [{idx + 1}] {citation.text_snippet?.substring(0, 100)}...
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <div className="animate-pulse">●</div>
                      <div className="animate-pulse animation-delay-200">●</div>
                      <div className="animate-pulse animation-delay-400">●</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Input Area */}
        <div className="border-t p-4">
          <div className="relative">
            <VoiceInputBar
              isListening={isListening}
              language={selectedLanguage}
              languages={languages}
              onLanguageChange={updateLanguage}
              onClose={() => {
                stopListening();
                setIsListening(false);
                resetTranscript();
              }}
            />
            <div className={cn("flex gap-2", isListening && "rounded-t-none")}>
              <div className="flex-1 relative">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(inputValue);
                    }
                  }}
                  placeholder="Ask about all documents..."
                  disabled={isLoading}
                  readOnly={isListening}
                  className="pr-16"
                  style={{ paddingRight: '4rem' }}
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {/* <Button
                  onClick={() => {
                    if (isListening) {
                      stopListening();
                      setIsListening(false);
                      resetTranscript();
                    } else {
                      startListening();
                      setIsListening(true);
                    }
                  }}
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 hover:bg-transparent"
                  disabled={isLoading}
                >
                  {isListening ? (
                    <MicOff className="h-4 w-4 text-destructive" />
                  ) : (
                    <Mic className="h-4 w-4 text-muted-foreground hover:text-primary" />
                  )}
                </Button> */}
                  <Button
                    onClick={() => handleSendMessage(inputValue)}
                    disabled={!inputValue.trim() || isLoading}
                    size="sm"
                    variant="ghost"
                    className="h-8 w-8 p-0 hover:bg-transparent"
                  >
                    <Send className="h-4 w-4 text-muted-foreground hover:text-primary" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Tip: I can compare documents, find patterns, and analyze relationships across all {documentCount} documents.
          </p>
        </div>
      </div>
    </div>
  );
}
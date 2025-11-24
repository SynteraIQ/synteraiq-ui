'use client';

import { useState, useEffect, useRef } from 'react';
import { Button, Input, Badge, ScrollArea, FollowUpQuestions, useSpeechToText, cn } from '@synteraiq/design-system';
import { MessageSquare, Send, Sparkles, FileText, RefreshCw, Download, PanelLeftClose, PanelLeftOpen, Mic, MicOff } from 'lucide-react';
import { useMutateAskDocuments } from '@/src/features/platform/knowledge/api/useMutateAskQuestion';
import { useMutateKnowledgeDocumentIngest } from '@/src/features/platform/knowledge/api/useMutateKnowledgeDocumentIngest';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { downloadKnowledgeDocument } from '@/src/features/platform/knowledge/utils/document-download-utils';
import { toast } from 'sonner';
import { ChatHistorySidebar, type ChatHistory } from './ChatHistorySidebar';
import { VoiceInputBar } from '@/src/features/platform/chat/ui/VoiceInputBar/VoiceInputBar';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  metadata?: any;
  follow_up_questions?: string[];
}

interface DocumentAIChatProps {
  documentId: string;
  documentTitle: string;
  documentSummary?: string;
  documentType?: string;
  pageCount?: number;
  fileSize?: string;
  quickActions?: Array<{
    id: string;
    label: string;
    userPrompt: string;
  }>;
  onPageNavigate?: (pageNumber: number, textSnippet?: string) => void;
}

export function DocumentAIChat({
  documentId,
  documentTitle,
  documentSummary,
  documentType = 'document',
  pageCount,
  fileSize,
  quickActions = [],
  onPageNavigate
}: DocumentAIChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isIngesting, setIsIngesting] = useState(false);
  const [documentProcessed, setDocumentProcessed] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | undefined>();
  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const askDocumentsMutation = useMutateAskDocuments();
  const ingestDocumentMutation = useMutateKnowledgeDocumentIngest();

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

  // Add initial message on component mount
  useEffect(() => {
    const initialMessage: Message = {
      id: 'initial-message',
      role: 'assistant',
      content: 'Hello! I can help you understand this document. If you haven\'t already, please click "Process Document" first to enable Q&A functionality.',
      timestamp: new Date().toISOString()
    };
    setMessages([initialMessage]);
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  // Sync transcript with input value
  useEffect(() => {
    if (transcript && isListening) {
      setInputValue(transcript);
    }
  }, [transcript, isListening]);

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
    setFollowUpQuestions([]); // Clear follow-up questions when user sends a message
    setIsLoading(true);

    try {
      const response = await askDocumentsMutation.mutateAsync({
        question: message,
        document_ids: [documentId],
        context: {
          user_role: "user",
          current_task: "document_review",
        },
        max_results: 5
      });

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.answer,
        timestamp: new Date().toISOString(),
        metadata: {
          sources: response.citations || response.sources || [],
          confidence: response.confidence,
          response_time: response.response_time || response.processing_time_ms
        },
        follow_up_questions: response.follow_up_questions
      };

      setMessages(prev => [...prev, assistantMessage]);
      setFollowUpQuestions(response.follow_up_questions || []);
    } catch (error) {
      console.error('Failed to get response:', error);

      // Extract error message
      let errorContent = 'Sorry, I encountered an error while processing your question.';
      if (error instanceof Error) {
        errorContent = `Error: ${error.message}`;

        // Check for specific error conditions
        if (error.message.includes('document not found') || error.message.includes('404')) {
          errorContent = 'This document has not been processed yet. Please click "Process Document" first.';
        } else if (error.message.includes('not ingested') || error.message.includes('not ready')) {
          errorContent = 'This document needs to be processed before you can ask questions. Please click "Process Document" first.';
        } else if (error.message.includes('500')) {
          errorContent = 'Server error occurred. The document may need to be processed first, or there might be an issue with the document format.';
        }
      }

      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: errorContent,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
      setFollowUpQuestions([]); // Clear follow-up questions on error
    } finally {
      setIsLoading(false);
    }
  };

  // Handle document ingestion
  const handleIngestDocument = async () => {
    setIsIngesting(true);
    try {
      await ingestDocumentMutation.mutateAsync({
        docId: documentId,
        params: {
          force_reprocess: false
        }
      });
      console.log('Document ingestion started successfully');
      setDocumentProcessed(true);

      // Add success message
      const successMessage: Message = {
        id: `system-${Date.now()}`,
        role: 'assistant',
        content: '✅ Document has been processed successfully! You can now ask questions about it.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, successMessage]);
    } catch (error) {
      console.error('Failed to ingest document:', error);
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: '❌ Failed to process document. Please try again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsIngesting(false);
    }
  };

  // Handle download
  const handleDownload = async () => {
    try {
      await downloadKnowledgeDocument(documentId, documentTitle);
      toast.success('Document downloaded successfully');
    } catch (err) {
      console.error('Failed to download file:', err);
      toast.error(err instanceof Error ? err.message : 'Failed to download document');
    }
  };

  // Handle history selection
  const handleHistorySelect = (history: ChatHistory) => {
    setMessages(history.messages);
    setCurrentHistoryId(history.id);
  };

  // Handle sidebar toggle
  const handleSidebarToggle = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Default quick actions if none provided
  const defaultQuickActions = [
    {
      id: 'summarize',
      label: 'Summarize',
      userPrompt: 'Summarize the key points from this document'
    },
    {
      id: 'explain',
      label: 'Key Concepts',
      userPrompt: 'Explain the main concepts in this document'
    },
    {
      id: 'takeaways',
      label: 'Takeaways',
      userPrompt: 'What are the key takeaways from this document?'
    },
    {
      id: 'examples',
      label: 'Examples',
      userPrompt: 'Show me examples from this document'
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
        isMultiDocument={false}
      />

      {/* Main Chat Area */}
      <div className="flex flex-col flex-1 relative">
        {/* Floating Sidebar Toggle */}
        {!isSidebarOpen && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSidebarToggle}
            className="absolute top-2 left-2 z-10 h-8 w-8 p-0 rounded-lg bg-background/80 backdrop-blur-sm border shadow-sm"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </Button>
        )}

        {/* Chat Messages */}
        <div className="flex-1 overflow-hidden bg-background">
          <ScrollArea className="h-full px-4" ref={scrollAreaRef}>
            <div className="py-4 space-y-3">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="p-3 rounded-full bg-primary/10 mb-3">
                    <MessageSquare className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm font-medium text-foreground mb-1">
                    Start a conversation
                  </p>
                  <p className="text-xs text-muted-foreground max-w-xs">
                    Ask questions about the document or use the quick actions above to get started
                  </p>
                </div>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} mb-2`}
                  >
                    <div className={`max-w-[75%]`}>
                      {/* Message bubble */}
                      <div
                        className={`${message.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-[18px] rounded-br-[4px]'
                          : 'bg-muted/60 rounded-[18px] rounded-bl-[4px]'
                          } px-4 py-2`}
                      >
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>

                        {/* Sources */}
                        {message.metadata?.sources && message.metadata.sources.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-current/10">
                            <div className="flex flex-wrap gap-1">
                              {message.metadata.sources.map((source: any, idx: number) => {
                                const pageNum = source.page ? Math.floor(source.page) : null;
                                return pageNum ? (
                                  <button
                                    key={idx}
                                    onClick={() => onPageNavigate?.(pageNum, source.text_snippet)}
                                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] transition-all ${message.role === 'user'
                                      ? 'bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground'
                                      : 'bg-background/60 hover:bg-background text-muted-foreground'
                                      }`}
                                    title={source.text_snippet ? source.text_snippet.substring(0, 200) : `Go to page ${pageNum}`}
                                  >
                                    <FileText className="h-2.5 w-2.5 opacity-60" />
                                    <span>p.{pageNum}</span>
                                  </button>
                                ) : null;
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Follow-up Questions for last assistant message */}
                      {message.role === 'assistant' &&
                        index === messages.length - 1 &&
                        followUpQuestions.length > 0 && (
                          <div className="mt-2 px-1">
                            <FollowUpQuestions
                              questions={followUpQuestions}
                              onQuestionClick={(question) => {
                                setFollowUpQuestions([]); // Clear the questions
                                handleSendMessage(question); // Auto-submit the question
                              }}
                            />
                          </div>
                        )}
                    </div>
                  </div>
                ))
              )}
              {isLoading && (
                <div className="flex justify-start mb-2">
                  <div className="bg-muted/60 rounded-[18px] rounded-bl-[4px] px-4 py-2">
                    <div className="flex items-center gap-1">
                      <div className="h-1.5 w-1.5 bg-muted-foreground/60 rounded-full animate-bounce" />
                      <div className="h-1.5 w-1.5 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="h-1.5 w-1.5 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>

                    {/* Follow-up Questions for last assistant message */}
                    {messages[messages.length - 1].role === 'assistant' &&
                      messages.length > 1 &&
                      followUpQuestions.length > 0 && (
                        <div className="mt-2 px-1">
                          <FollowUpQuestions
                            questions={followUpQuestions}
                            onQuestionClick={(question) => {
                              setFollowUpQuestions([]); // Clear the questions
                              handleSendMessage(question); // Auto-submit the question
                            }}
                          />
                        </div>
                      )}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Input Area */}
        <div className="p-3 bg-background">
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
            <div className="flex items-center gap-2">
              <div className={cn("flex-1 relative", isListening && "rounded-t-none")}>
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(inputValue);
                    }
                  }}
                  placeholder="Message..."
                  className="border-0 bg-muted/30 focus:bg-muted/50 rounded-full px-4"
                  style={{ paddingRight: '4rem' }}
                  disabled={isLoading}
                  readOnly={isListening}
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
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
                    className="h-7 w-7 p-0 hover:bg-transparent"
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
                    className="h-7 w-7 p-0 hover:bg-transparent"
                  >
                    <Send className="h-4 w-4 text-muted-foreground hover:text-primary" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions - Bottom */}
        <div className="px-3 pb-3">
          <div className="flex flex-wrap gap-1.5">
            {actions.map((action) => (
              <Button
                key={action.id}
                variant="ghost"
                size="sm"
                className="h-7 px-3 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-full"
                onClick={() => handleSendMessage(action.userPrompt)}
                disabled={isLoading}
              >
                {action.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, Button, Input, Badge, ScrollArea, ChatMessages, ChatInput } from '@synteraiq/design-system';
import { MessageSquare, Send, Sparkles, FileText, RefreshCw, Download, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useMutateAskDocuments } from '@/src/features/knowledge/api/useMutateAskQuestion';
import { useMutateKnowledgeDocumentIngest } from '@/src/features/knowledge/api/useMutateKnowledgeDocumentIngest';
import { authStorage } from '@/src/features/auth/utils/auth-storage';
import { ChatHistorySidebar, type ChatHistory } from './ChatHistorySidebar';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  metadata?: any;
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
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const askDocumentsMutation = useMutateAskDocuments();
  const ingestDocumentMutation = useMutateKnowledgeDocumentIngest();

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

  // Handle sending a message
  const handleSendMessage = async (message: string) => {
    if (!message.trim() || isLoading) return;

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
        }
      };

      setMessages(prev => [...prev, assistantMessage]);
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
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const downloadUrl = `${baseUrl}/knowledge/documents/${documentId}/file?format=pdf`;
    
    // Get auth token
    const token = authStorage.getAccessToken();
    
    if (!token) {
      console.error('No authentication token available');
      return;
    }
    
    try {
      const response = await fetch(downloadUrl, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to download file');
      }
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      // Create a temporary link and trigger download
      const a = document.createElement('a');
      a.href = url;
      a.download = documentTitle || `document-${documentId}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      // Clean up the blob URL
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download file:', err);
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
                  <MessageSquare className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-semibold text-foreground">Document Assistant</h2>
                </div>
                <p className="text-xs text-muted-foreground">
                  Ask questions about your document
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={handleIngestDocument}
              disabled={isIngesting}
              className="h-7 px-2 text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1 ${isIngesting ? 'animate-spin' : ''}`} />
              {isIngesting ? 'Processing...' : 'Process Document'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDownload}
              className="h-7 px-2"
              title="Download Document"
            >
              <Download className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Document Info Card */}
      <div className="px-4 py-3 border-b bg-muted/20">
        <div className="flex items-start gap-3">
          <div className="p-1.5 bg-primary/10 rounded-md">
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-foreground truncate">
              {documentTitle}
            </h3>
            {documentSummary && (
              <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                {documentSummary}
              </p>
            )}
            <div className="flex items-center gap-3 mt-1.5">
              <Badge variant="outline" className="text-xs h-4 px-1.5">
                {documentType}
              </Badge>
              {pageCount && (
                <span className="text-xs text-muted-foreground">
                  {pageCount} pages
                </span>
              )}
              {fileSize && (
                <span className="text-xs text-muted-foreground">
                  {fileSize}
                </span>
              )}
            </div>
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

      {/* Chat Messages */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full px-4" ref={scrollAreaRef}>
          <div className="py-4 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <div className="p-3 rounded-full bg-muted mb-3">
                  <MessageSquare className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-foreground mb-1">
                  Start a conversation
                </p>
                <p className="text-xs text-muted-foreground max-w-xs">
                  Ask questions about the document or use the quick actions above to get started
                </p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    } rounded-lg px-3 py-2`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    {message.metadata?.sources && message.metadata.sources.length > 0 && (
                      <div className="mt-2 pt-1.5 border-t border-current/10">
                        <div className="flex flex-wrap gap-2 items-center">
                          <span className="text-[10px] font-medium opacity-50 uppercase">Sources:</span>
                          {message.metadata.sources.map((source: any, idx: number) => {
                            const pageNum = source.page ? Math.floor(source.page) : null;
                            return (
                              <button
                                key={idx}
                                onClick={() => {
                                  if (pageNum && onPageNavigate) {
                                    onPageNavigate(pageNum, source.text_snippet);
                                  }
                                }}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-primary/10 hover:bg-primary/20 hover:bg-yellow-200 dark:hover:bg-yellow-900/50 transition-all"
                                title={source.text_snippet ? source.text_snippet.substring(0, 200) : `Go to page ${pageNum}`}
                                disabled={!pageNum || !onPageNavigate}
                              >
                                <span className="text-[10px] font-semibold text-primary">
                                  [{source.source_number}]
                                </span>
                                {pageNum && (
                                  <span className="text-[10px] text-primary/80">
                                    p.{pageNum}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 bg-primary rounded-full animate-bounce" />
                    <div className="h-2 w-2 bg-primary rounded-full animate-bounce delay-75" />
                    <div className="h-2 w-2 bg-primary rounded-full animate-bounce delay-150" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Input Area */}
      <div className="border-t p-4">
        <div className="flex items-center gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(inputValue);
              }
            }}
            placeholder="Ask a question about this document..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button
            onClick={() => handleSendMessage(inputValue)}
            disabled={!inputValue.trim() || isLoading}
            size="sm"
            className="px-3"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
      </div>
    </div>
  );
}
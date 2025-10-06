'use client';

import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Badge } from '@synteraiq/design-system';
import { Send, Loader2, Trash2, ExternalLink } from 'lucide-react';
import { useMutateAskDocuments } from '@/src/features/knowledge/api/useMutateAskQuestion';
import { DocumentViewerSlider } from './DocumentViewerSlider';

interface Citation {
  chunk_id: string;
  text_snippet: string;
  page?: number;
  section?: string;
  knowledge_item_id: string;
  similarity_score: number;
  source_number: number;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  reference?: string;
  citations?: Citation[];
}

interface SegsChatMobileProps {
  selectedTopics?: string[];
  documentIds?: string[];
  manualIds?: string[];
  documentsData?: any; // Documents data to map IDs to titles
}

export interface SegsChatMobileHandle {
  sendMessage: (message: string) => void;
  clearChat: () => void;
}

export const SegsChatMobile = forwardRef<SegsChatMobileHandle, SegsChatMobileProps>(
  ({ selectedTopics = [], documentIds = [], manualIds = [], documentsData }, ref) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Document viewer state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerDocId, setViewerDocId] = useState<string>('');
  const [viewerDocTitle, setViewerDocTitle] = useState<string>('');
  const [viewerPage, setViewerPage] = useState<number>(1);
  const [viewerPages, setViewerPages] = useState<number[]>([]);
  const [viewerPageIndex, setViewerPageIndex] = useState<number>(0);
  
  const askDocumentsMutation = useMutateAskDocuments();

  // Helper function to get document title from ID
  const getDocumentTitle = (docId: string): string => {
    if (!documentsData?.documents) return docId;
    const doc = documentsData.documents.find((d: any) => d.id === docId);
    return doc?.title || docId;
  };

  // Group citations by document
  const groupCitationsByDocument = (citations: Citation[]) => {
    const grouped: Record<string, { title: string; pages: number[] }> = {};
    
    citations.forEach(citation => {
      const docId = citation.knowledge_item_id;
      const title = getDocumentTitle(docId);
      
      if (!grouped[docId]) {
        grouped[docId] = { title, pages: [] };
      }
      
      if (citation.page && !grouped[docId].pages.includes(citation.page)) {
        grouped[docId].pages.push(citation.page);
      }
    });
    
    // Sort pages for each document
    Object.values(grouped).forEach(doc => {
      doc.pages.sort((a, b) => a - b);
    });
    
    return grouped;
  };

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    sendMessage: (message: string) => {
      handleSendMessage(message);
    },
    clearChat: () => {
      handleClearChat();
    }
  }));

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Handle sending a message
  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || inputValue.trim();
    if (!textToSend || isLoading) return;
    
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    
    try {
      // If we have document IDs, use the mutation, otherwise simulate response
      if (documentIds.length > 0) {
        const response = await askDocumentsMutation.mutateAsync({
          question: textToSend,
          document_ids: documentIds,
          manual_ids: manualIds,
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
            : undefined,
          citations: response.citations || []
        };
        
        setMessages(prev => [...prev, assistantMessage]);
        setIsLoading(false);
      } else {
        // Simulated response for demo purposes
        setTimeout(() => {
          const assistantMessage: Message = {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: 'Please upload documents or wait for documents to be loaded to get real answers. This is a demo response.',
            timestamp: new Date().toISOString(),
            reference: 'Demo Mode'
          };
          
          setMessages(prev => [...prev, assistantMessage]);
          setIsLoading(false);
        }, 1000);
        return;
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
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Handle clearing the chat
  const handleClearChat = () => {
    setMessages([]);
    setInputValue('');
  };

  // Handle opening document viewer
  const handleOpenDocument = (docId: string, docTitle: string, page?: number, allPages?: number[]) => {
    setViewerDocId(docId);
    setViewerDocTitle(docTitle);
    setViewerPage(page || 1);
    setViewerPages(allPages || []);
    setViewerPageIndex(0);
    setViewerOpen(true);
  };

  return (
    <div className="h-full flex flex-col relative bg-background">
      {/* Selected Topics Badge */}
      {selectedTopics.length > 0 && (
        <div className="px-4 py-2 bg-muted/30 border-b flex-shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Active Topics:</span>
            <Badge variant="secondary" className="text-xs">
              {selectedTopics.length} selected
            </Badge>
          </div>
        </div>
      )}

      {/* Chat Messages Area */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 py-4"
        style={{ paddingBottom: '100px' }} // Extra padding to ensure messages don't hide behind input
      >
        {messages.length === 0 ? (
          <div className="flex items-center justify-center min-h-[200px]">
            <div className="text-center px-4">
              <p className="text-muted-foreground text-sm">
                Ask any question about AGL systems, procedures, or maintenance
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                {documentIds.length > 0 
                  ? `${documentIds.length} documents ready`
                  : 'Waiting for documents to load...'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                  {/* Message bubble */}
                  <div className={`rounded-lg px-3 py-2 ${
                    message.role === 'user' 
                      ? 'bg-primary text-primary-foreground ml-auto' 
                      : 'bg-muted'
                  }`}>
                    <p className="text-sm leading-relaxed break-words">{message.content}</p>
                  </div>
                  
                  {/* Citations for assistant messages */}
                  {message.role === 'assistant' && message.citations && message.citations.length > 0 && (
                    <div className="mt-2 px-1">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Sources:</p>
                      <div className="space-y-0.5">
                        {Object.entries(groupCitationsByDocument(message.citations)).map(([docId, doc]) => (
                          <div key={docId} className="text-xs text-muted-foreground">
                            <button
                              onClick={() => handleOpenDocument(docId, doc.title, doc.pages[0], doc.pages)}
                              className="font-medium hover:text-primary hover:underline inline-flex items-center gap-1 transition-colors"
                            >
                              • {doc.title}
                              <ExternalLink className="h-2.5 w-2.5" />
                            </button>
                            {doc.pages.length > 0 && (
                              <span className="ml-1 text-[10px]">
                                (Page{doc.pages.length > 1 ? 's' : ''}:
                                {doc.pages.map((pageNum, idx) => (
                                  <span key={idx}>
                                    {idx > 0 && ', '}
                                    <button
                                      onClick={() => handleOpenDocument(docId, doc.title, pageNum, doc.pages)}
                                      className="hover:text-primary hover:underline transition-colors"
                                    >
                                      {pageNum}
                                    </button>
                                  </span>
                                ))}
                                )
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Timestamp */}
                  <p className={`text-xs text-muted-foreground mt-0.5 px-1 ${
                    message.role === 'user' ? 'text-right' : 'text-left'
                  }`}>
                    {new Date(message.timestamp).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </p>
                </div>
              </div>
            ))}
            
            {/* Loading indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg px-3 py-2 max-w-[85%]">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span className="text-sm">Searching...</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Area - Fixed at bottom with absolute positioning */}
      <div className="absolute bottom-0 left-0 right-0 border-t bg-background px-4 py-3 shadow-lg">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask a question..."
            className="flex-1 h-10 px-3 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
            disabled={isLoading}
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || isLoading}
            className="px-4 h-10 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
          {/* Clear Chat Button */}
          {messages.length > 0 && (
            <button
              onClick={handleClearChat}
              className="px-3 h-10 border border-input bg-background rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
              title="Clear chat"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Document Viewer Slider */}
      <DocumentViewerSlider
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        documentId={viewerDocId}
        documentTitle={viewerDocTitle}
        page={viewerPage}
        allPages={viewerPages}
        currentPageIndex={viewerPageIndex}
        onPageChange={setViewerPageIndex}
      />
    </div>
  );
});

SegsChatMobile.displayName = 'SegsChatMobile';
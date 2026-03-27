'use client';

import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import {
  Card,
  Button,
  Input,
  ScrollArea,
  FollowUpQuestions,
  useSpeechToText,
  cn,
  getErrorMessage,
  Badge,
} from '@synteraiq/design-system';
import { Send, Loader2, Trash2, ExternalLink, FileText, MessageCircle } from 'lucide-react';
import { useMutateAskDocuments } from '@/src/features/platform/knowledge/api/useMutateAskQuestion';
import { VoiceInputBar } from '@/src/features/platform/chat/ui/VoiceInputBar';
import { KnowledgeDocument } from '@/src/features/platform/knowledge/model/types';
import { DocumentViewerSlider } from './DocumentViewerSlider';
import { DocumentKnowledgeGraph } from './DocumentKnowledgeGraph';
import { toast } from 'sonner';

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
  follow_up_questions?: string[];
  documentCount?: number;
}

interface AskV2ChatProps {
  documentIds?: string[];
  selectedDocuments?: KnowledgeDocument[];
  documentsData?: any; // Documents data to map IDs to titles
  /** True when the knowledge scope has no documents (distinct from "none selected"). */
  isCorpusEmpty?: boolean;
}

export interface AskV2ChatHandle {
  sendMessage: (message: string) => void;
  clearChat: () => void;
}

export const AskV2Chat = forwardRef<AskV2ChatHandle, AskV2ChatProps>(
  ({ documentIds = [], selectedDocuments = [], documentsData, isCorpusEmpty = false }, ref) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([]);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Voice input state
    const [isListening, setIsListening] = useState(false);

    // Document viewer state
    const [viewerOpen, setViewerOpen] = useState(false);
    const [viewerDocId, setViewerDocId] = useState('');
    const [viewerDocTitle, setViewerDocTitle] = useState('');
    const [viewerPage, setViewerPage] = useState(1);
    const [viewerPages, setViewerPages] = useState<number[]>([]);
    const [viewerPageIndex, setViewerPageIndex] = useState(0);

    /** Single-document scope: show Chat | Knowledge graph in this panel */
    const [centerTab, setCenterTab] = useState<'chat' | 'graph'>('chat');
    const singleDocumentId = documentIds.length === 1 ? documentIds[0] : null;

    /** vector = RAG (Pinecone); graph = RAG + knowledge-graph neighborhood context */
    const [retrievalMode, setRetrievalMode] = useState<'vector' | 'graph'>('vector');

    useEffect(() => {
      if (!singleDocumentId) {
        setCenterTab('chat');
      }
    }, [singleDocumentId]);

    const askDocumentsMutation = useMutateAskDocuments();

    // Speech-to-text hook for voice input
    const {
      transcript,
      startListening,
      stopListening,
      selectedLanguage,
      updateLanguage,
      languages,
      resetTranscript,
    } = useSpeechToText();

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

    // Auto-update input from transcript
    useEffect(() => {
      if (transcript && isListening) {
        setInputValue(transcript);
      }
    }, [transcript, isListening]);

    // Handle sending a message
    const handleSendMessage = async (messageText?: string) => {
      const textToSend = messageText || inputValue.trim();
      if (!textToSend || isLoading) return;

      if (isCorpusEmpty) {
        toast.error('Add documents in the Upload tab before asking questions.');
        return;
      }

      const userMessage: Message = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: textToSend,
        timestamp: new Date().toISOString(),
        documentCount: documentIds.length
      };

      setMessages(prev => [...prev, userMessage]);
      setInputValue('');
      setFollowUpQuestions([]); // Clear follow-up questions when user sends a message

      // Stop listening if active
      if (isListening) {
        stopListening();
        setIsListening(false);
        resetTranscript();
      }

      setIsLoading(true);

      try {
        if (!documentIds.length) {
          throw new Error('Please select at least one document to query');
        }

        const response = await askDocumentsMutation.mutateAsync({
          question: textToSend,
          document_ids: documentIds,
          manual_ids: [],
          context: {
            user_role: "user",
            current_task: "multi_document_query",
            document_count: documentIds.length
          },
          max_results: 5,
          retrieval_mode: retrievalMode,
        });

        const assistantMessage: Message = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: response.answer,
          timestamp: new Date().toISOString(),
          reference: response.sources?.[0]?.title
            ? `Ref: ${response.sources[0].excerpt}`
            : undefined,
          citations: response.citations || [],
          follow_up_questions: response.follow_up_questions || []
        };

        setMessages(prev => [...prev, assistantMessage]);
        setFollowUpQuestions(response.follow_up_questions || []);
        setIsLoading(false);

      } catch (error) {
        console.error('Failed to get response:', error);

        const message = getErrorMessage(error, 'Sorry, I encountered an error. Please try again.');
        toast.error(message);

        const errorMessage: Message = {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: message,
          timestamp: new Date().toISOString()
        };

        setMessages(prev => [...prev, errorMessage]);
        setFollowUpQuestions([]); // Clear follow-up questions on error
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
      setFollowUpQuestions([]);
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

    const getWelcomeMessage = () => {
      if (isCorpusEmpty) {
        return (
          <div className="flex flex-col items-center justify-center h-full px-4">
            <FileText className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-muted-foreground text-sm text-center mb-2 font-medium">
              No documents in this knowledge scope yet
            </p>
            <p className="text-muted-foreground text-xs text-center max-w-md">
              Upload and publish documents from the Upload tab, then return here to ask questions.
            </p>
          </div>
        );
      }
      if (documentIds.length === 0) {
        return (
          <div className="flex flex-col items-center justify-center h-full">
            <FileText className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-muted-foreground text-sm text-center mb-2">
              No documents selected
            </p>
            <p className="text-muted-foreground text-xs text-center max-w-md">
              Please select one or more documents from the sidebar to start asking questions
            </p>
          </div>
        );
      }

      return (
        <div className="flex flex-col items-center justify-center h-full">
          <MessageCircle className="h-10 w-10 text-primary/30 mb-3" />
          <p className="text-muted-foreground text-sm text-center mb-2">
            Ready to answer questions
          </p>
          <p className="text-muted-foreground text-xs text-center max-w-md">
            {selectedDocuments.length > 0
              ? `Searching in ${selectedDocuments.length} selected document${selectedDocuments.length !== 1 ? 's' : ''}`
              : `Searching in all of ${documentIds.length} document${documentIds.length !== 1 ? 's' : ''}`
            }
          </p>
          {selectedDocuments.length === 0 && documentIds.length > 0 && (
            <p className="text-muted-foreground text-xs text-center max-w-md mt-1">
              To search specific documents, select them from the left sidebar
            </p>
          )}
          {selectedDocuments.length > 0 && selectedDocuments.length <= documentIds.length && (
            <div className="mt-3 max-w-md flex flex-col items-center">
              <div className="flex flex-wrap gap-1 justify-center">
                {selectedDocuments.slice(0, 5).map(doc => (
                  <Badge
                    key={doc.id}
                    variant="secondary"
                    className="text-xs px-2 py-0.5"
                  >
                    {doc.title.length > 30 ? `${doc.title.substring(0, 30)}...` : doc.title}
                  </Badge>
                ))}
                {selectedDocuments.length > 5 && (
                  <Badge
                    variant="outline"
                    className="text-xs px-2 py-0.5"
                  >
                    +{selectedDocuments.length - 5} more
                  </Badge>
                )}
              </div>
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="flex flex-col h-full min-h-0">
        {singleDocumentId ? (
          <div className="flex-shrink-0 flex gap-1 border-b bg-muted/30 px-2 py-1.5 sm:px-3">
            <Button
              type="button"
              variant={centerTab === 'chat' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-8 flex-1 text-xs sm:h-7 sm:flex-none"
              onClick={() => setCenterTab('chat')}
            >
              Chat
            </Button>
            <Button
              type="button"
              variant={centerTab === 'graph' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-8 flex-1 text-xs sm:h-7 sm:flex-none"
              onClick={() => setCenterTab('graph')}
            >
              Graph
            </Button>
          </div>
        ) : null}

        {singleDocumentId && centerTab === 'graph' ? (
          <div className="flex-1 min-h-0 min-w-0">
            <DocumentKnowledgeGraph documentId={singleDocumentId} />
          </div>
        ) : (
          <>
        <div className="flex-shrink-0 flex flex-wrap items-center gap-2 border-b bg-muted/20 px-3 py-2 sm:px-4">
          <span className="text-xs text-muted-foreground">Answer mode</span>
          <div className="flex items-center gap-1 rounded-md border border-border bg-background p-0.5">
            <Button
              type="button"
              variant={retrievalMode === 'vector' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setRetrievalMode('vector')}
            >
              RAG
            </Button>
            <Button
              type="button"
              variant={retrievalMode === 'graph' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setRetrievalMode('graph')}
            >
              Graph
            </Button>
          </div>
          <span className="text-[10px] text-muted-foreground hidden sm:inline max-w-[min(100%,280px)]">
            RAG uses vector search; Graph adds knowledge-graph context when available.
          </span>
        </div>
        {/* Chat Messages Area */}
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-3 sm:px-6 sm:py-4"
        >
          {messages.length === 0 ? (
            getWelcomeMessage()
          ) : (
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[min(100%,92vw)] sm:max-w-[70%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}
                  >
                    {/* Message bubble */}
                    <div className={`rounded-lg px-4 py-3 ${message.role === 'user'
                      ? 'bg-primary text-primary-foreground ml-auto'
                      : 'bg-muted'
                      }`}>
                      <p className="text-sm leading-relaxed">{message.content}</p>
                      {/* {message.role === 'user' && message.documentCount && message.documentCount > 0 && ( */}
                      {/*   <p className="text-xs opacity-80 mt-2"> */}
                      {/*     Querying {message.documentCount} document{message.documentCount !== 1 ? 's' : ''} */}
                      {/*   </p> */}
                      {/* )} */}
                    </div>

                    {/* Citations for assistant messages */}
                    {message.role === 'assistant' && message.citations && message.citations.length > 0 && (
                      <div className="mt-2 px-1">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Sources:</p>
                        <div className="space-y-1">
                          {Object.entries(groupCitationsByDocument(message.citations)).map(([docId, doc]) => (
                            <div key={docId} className="text-xs text-muted-foreground">
                              <button
                                onClick={() => handleOpenDocument(docId, doc.title, doc.pages[0], doc.pages)}
                                className="font-medium hover:text-primary hover:underline inline-flex items-center gap-1 transition-colors"
                              >
                                • {doc.title}
                                <ExternalLink className="h-3 w-3" />
                              </button>
                              {doc.pages.length > 0 && (
                                <span className="ml-1">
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

                    {/* Follow-up Questions for last assistant message */}
                    {message.role === 'assistant' &&
                      index === messages.length - 1 &&
                      followUpQuestions.length > 0 && (
                        <div className="mt-3 px-1">
                          <FollowUpQuestions
                            questions={followUpQuestions}
                            onQuestionClick={(question) => {
                              setFollowUpQuestions([]); // Clear the questions
                              handleSendMessage(question); // Auto-submit the question
                            }}
                          />
                        </div>
                      )}

                    {/* Timestamp */}
                    <p className={`text-xs text-muted-foreground mt-1 px-1 ${message.role === 'user' ? 'text-right' : 'text-left'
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
                  <div className="bg-muted rounded-lg px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm">
                        {selectedDocuments.length > 0
                          ? `Searching ${documentIds.length} selected document${documentIds.length !== 1 ? 's' : ''}...`
                          : `Searching across all of ${documentIds.length} document${documentIds.length !== 1 ? 's' : ''}...`
                        }
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="flex-none shrink-0 border-t">
          <div className="px-3 py-3 sm:px-6 sm:py-4">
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
              <div className={cn("flex gap-2 items-center", isListening && "rounded-t-none border-t-0")}>
                <div className="flex-1 relative">
                  <MessageCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={
                      documentIds.length === 0
                        ? "Select documents to start asking questions..."
                        : selectedDocuments.length > 0
                          ? `Ask a question across ${documentIds.length} selected document${documentIds.length !== 1 ? 's' : ''}...`
                          : `Ask a question across all of ${documentIds.length} document${documentIds.length !== 1 ? 's' : ''}...`
                    }
                    className="w-full pl-10 pr-4 h-10"
                    readOnly={isListening}
                    disabled={isLoading || documentIds.length === 0}
                  />
                </div>
                <Button
                  onClick={() => handleSendMessage()}
                  disabled={!inputValue.trim() || isLoading || documentIds.length === 0}
                  size="default"
                  className="px-4 h-10"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Ask
                    </>
                  )}
                </Button>
                {/* Clear Chat Button */}
                {messages.length > 0 && (
                  <Button
                    onClick={handleClearChat}
                    variant="outline"
                    size="default"
                    className="px-4 h-10"
                    title="Clear chat history"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
          </>
        )}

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

AskV2Chat.displayName = 'AskV2Chat';

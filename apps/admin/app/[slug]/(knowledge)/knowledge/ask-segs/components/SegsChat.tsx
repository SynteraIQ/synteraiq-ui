'use client';

import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Card, Button, Input, ScrollArea, FollowUpQuestions, useSpeechToText, cn, getErrorMessage } from '@synteraiq/design-system';
import { Send, Loader2, Trash2, ExternalLink, Mic, MicOff, MessageSquare } from 'lucide-react';
import { useMutateAskDocuments } from '@/src/features/platform/knowledge/api/useMutateAskQuestion';
import { useStreamAskDocuments } from '@/src/features/platform/knowledge/api/useStreamAskDocuments';
import { useFetchChatSession } from '@/src/features/platform/knowledge/api/useFetchChatSession';
import { useFetchChatSessions } from '@/src/features/platform/knowledge/api/useFetchChatSessions';
import { DocumentViewerSlider } from './DocumentViewerSlider';
import { VoiceInputBar } from '@/src/features/platform/chat/ui/VoiceInputBar';
import { SegsChatHistorySidebar, type ChatHistory } from './SegsChatHistorySidebar';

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
}

interface SegsChatProps {
  selectedTopics?: string[];
  documentIds?: string[];
  manualIds?: string[];
  documentsData?: any; // Documents data to map IDs to titles
  workspaceId: string; // Required for chat session management
}

export interface SegsChatHandle {
  sendMessage: (message: string) => void;
  clearChat: () => void;
}

export const SegsChat = forwardRef<SegsChatHandle, SegsChatProps>(
  ({ selectedTopics = [], documentIds = [], manualIds = [], documentsData, workspaceId }, ref) => {

    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([]);
    const [streamingContent, setStreamingContent] = useState<string>('');
    const [isStreamingActive, setIsStreamingActive] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Chat session tracking
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
    const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
    const [currentHistoryId, setCurrentHistoryId] = useState<string | undefined>();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Closed by default
    
    // Sidebar refresh trigger
    const [shouldRefreshSidebar, setShouldRefreshSidebar] = useState(false);

    // Voice input state
    const [isListening, setIsListening] = useState(false);

    // Document viewer state
    const [viewerOpen, setViewerOpen] = useState(false);
    const [viewerDocId, setViewerDocId] = useState<string>('');
    const [viewerDocTitle, setViewerDocTitle] = useState<string>('');
    const [viewerPage, setViewerPage] = useState<number>(1);
    const [viewerPages, setViewerPages] = useState<number[]>([]);
    const [viewerPageIndex, setViewerPageIndex] = useState<number>(0);

    const askDocumentsMutation = useMutateAskDocuments();
    const { streamAsk, isStreaming } = useStreamAskDocuments();
    
    // Fetch session messages when a session is selected
    const { data: sessionData } = useFetchChatSession(
      selectedSessionId,
      !!selectedSessionId
    );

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

    // Load session messages when sessionData is available
    useEffect(() => {
      if (sessionData?.session) {
        console.log('Loading SEGS session messages:', sessionData.session);
        
        // Transform backend messages to local Message format
        const loadedMessages: Message[] = sessionData.session.messages?.map(msg => ({
          id: msg.id,
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
          timestamp: msg.created_at,
          citations: msg.citation_metadata?.citations || [],
          metadata: msg.citation_metadata
        })) || [];

        setMessages(loadedMessages);
        console.log('Loaded SEGS messages:', loadedMessages.length);
      }
    }, [sessionData]);

    // Handle history selection
    const handleHistorySelect = (history: ChatHistory) => {
      console.log('Selected SEGS session:', history.id);
      setSelectedSessionId(history.id); // Trigger fetch
      setCurrentHistoryId(history.id);
      setCurrentSessionId(history.id); // Set the session ID for sending messages
    };

    // Handle new chat
    const handleNewChat = () => {
      setMessages([]);
      setCurrentHistoryId(undefined);
      setCurrentSessionId(null);
      setSelectedSessionId(null);
      setFollowUpQuestions([]);
      // Trigger refresh to update sidebar
      setShouldRefreshSidebar(true);
    };

    // Handle sidebar toggle
    const handleSidebarToggle = () => {
      setIsSidebarOpen(!isSidebarOpen);
    };

    // Handle sidebar refresh completion
    const handleSidebarRefreshComplete = () => {
      setShouldRefreshSidebar(false);
    };

    // Handle sending a message with streaming
    const handleSendMessage = async (messageText?: string) => {
      const textToSend = messageText || inputValue.trim();
      if (!textToSend || isLoading || isStreaming) return;

      const userMessage: Message = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: textToSend,
        timestamp: new Date().toISOString()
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
        if (!documentIds.length && !manualIds.length) {
          throw new Error('No document or manuals provided');
        }

        // Create a placeholder assistant message for streaming
        const assistantMessageId = `assistant-${Date.now()}`;
        const assistantMessage: Message = {
          id: assistantMessageId,
          role: 'assistant',
          content: '',
          timestamp: new Date().toISOString(),
          citations: [],
          follow_up_questions: []
        };

        setMessages(prev => [...prev, assistantMessage]);
        setStreamingContent(''); // Reset streaming content
        setIsStreamingActive(true); // Mark streaming as active

        // Use streaming API
        await streamAsk(
          {
            question: textToSend,
            document_ids: documentIds || [],
            manual_ids: manualIds || [],
            context: {
              user_role: "user",
              current_task: "segs_query",
              selected_topics: selectedTopics
            },
            max_results: 5,
            chat_session_id: currentSessionId
          },
          // onToken callback - update streaming content state
          (token: string) => {
            setStreamingContent(prev => prev + token);
            // Auto-scroll to bottom
            setTimeout(() => {
              if (scrollRef.current) {
                scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
              }
            }, 0);
          },
          // onComplete callback - finalize message with citations
          (data) => {
            setIsStreamingActive(false); // Mark streaming as complete
            
            setMessages(prev =>
              prev.map(msg =>
                msg.id === assistantMessageId
                  ? {
                      ...msg,
                      content: streamingContent || data.answer,
                      citations: data.citations || [],
                      follow_up_questions: data.metadata?.follow_up_questions || []
                    }
                  : msg
              )
            );

            // Store the session ID from backend response
            if (data.session_id) {
              const isNewSession = !currentSessionId;
              setCurrentSessionId(data.session_id);
              
              // Also set as current history ID for UI highlighting
              if (!currentHistoryId) {
                setCurrentHistoryId(data.session_id);
              }

              // If this is a new session, trigger sidebar refresh
              if (isNewSession) {
                console.log('New SEGS session created:', data.session_id);
                setShouldRefreshSidebar(true);
                
                // Poll again for auto-generated title
                setTimeout(() => {
                  setShouldRefreshSidebar(true);
                }, 3000);
              }
            }

            setFollowUpQuestions(data.metadata?.follow_up_questions || []);
            setIsLoading(false);
          },
          // onError callback
          (error: string) => {
            console.error('Failed to get streaming response:', error);
            setIsStreamingActive(false); // Stop streaming

            const errorMessage: Message = {
              id: `error-${Date.now()}`,
              role: 'assistant',
              content: error,
              timestamp: new Date().toISOString()
            };

            // Remove the placeholder message and add error message
            setMessages(prev => 
              prev.filter(msg => msg.id !== assistantMessageId).concat(errorMessage)
            );
            setFollowUpQuestions([]);
            setIsLoading(false);
          }
        );

      } catch (error) {
        console.error('Failed to initiate streaming:', error);
        setIsStreamingActive(false); // Stop streaming

        const message = getErrorMessage(error, 'Sorry, I encountered an error. Please try again.')
        console.log(error)

        const errorMessage: Message = {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: message,
          timestamp: new Date().toISOString()
        };

        setMessages(prev => [...prev, errorMessage]);
        setFollowUpQuestions([]);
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
      <div className="flex h-full">
        {/* Chat History Sidebar */}
        <SegsChatHistorySidebar
          isOpen={isSidebarOpen}
          onToggle={handleSidebarToggle}
          onSelectHistory={handleHistorySelect}
          currentHistoryId={currentHistoryId}
          workspaceId={workspaceId}
          onNewChat={handleNewChat}
          shouldRefresh={shouldRefreshSidebar}
          onRefreshComplete={handleSidebarRefreshComplete}
        />

        {/* Main Chat Area */}
        <div className="flex flex-col flex-1 h-full relative">
          {/* Toggle button when sidebar is closed */}
          {!isSidebarOpen && (
            <div className="absolute top-4 left-4 z-10">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSidebarToggle}
                className="h-8 w-8 p-0 shadow-md bg-background/80 backdrop-blur-sm"
                title="Show chat history"
              >
                <MessageSquare className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Chat Messages Area */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto min-h-0 px-6 py-4"
          >
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground text-sm">
                Ask any question about AGL systems, procedures, or maintenance
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                    {/* Message bubble */}
                    <div className={`rounded-lg px-4 py-3 ${message.role === 'user'
                      ? 'bg-primary text-primary-foreground ml-auto'
                      : 'bg-muted'
                      }`}>
                      <p className="text-sm leading-relaxed">
                        {message.role === 'assistant' && index === messages.length - 1 && isStreamingActive
                          ? streamingContent
                          : message.content
                        }
                      </p>
                    </div>

                    {/* Citations for assistant messages */}
                    {message.role === 'assistant' && message.citations && message.citations.length > 0 && (
                      <div className="mt-2 px-1">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Sources:</p>
                        <div className="space-y-1">
                          {Object.entries(groupCitationsByDocument(message.citations)).map(([docId, doc]) => (
                            <div key={docId} className="text-xs">
                              <button
                                onClick={() => handleOpenDocument(docId, doc.title, doc.pages[0], doc.pages)}
                                className="font-medium text-primary hover:text-primary/80 hover:underline inline-flex items-center gap-1 transition-colors"
                              >
                                • {doc.title}
                                <ExternalLink className="h-3 w-3" />
                              </button>
                              {doc.pages.length > 0 && (
                                <span className="ml-1 text-muted-foreground">
                                  (Page{doc.pages.length > 1 ? 's' : ''}:
                                  {doc.pages.map((pageNum, idx) => (
                                    <span key={idx}>
                                      {idx > 0 && ', '}
                                      <button
                                        onClick={() => handleOpenDocument(docId, doc.title, pageNum, doc.pages)}
                                        className="text-primary hover:text-primary/80 hover:underline transition-colors"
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
              {(isLoading || isStreaming) && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm">
                        {isStreaming ? 'Generating answer...' : 'Searching knowledge base...'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="flex-none border-t bg-background px-6 py-4">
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
            <div className={cn("flex gap-2", isListening && "rounded-t-none border-t-0")}>
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your question here..."
                className="flex-1"
                readOnly={isListening}
                disabled={isLoading || isStreaming}
              />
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
                variant={isListening ? "destructive" : "outline"}
                size="default"
                className="px-4"
                title={isListening ? "Stop recording" : "Start voice input"}
                disabled={isLoading}
              >
                {isListening ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </Button> */}
              <Button
                onClick={() => handleSendMessage()}
                disabled={!inputValue.trim() || isLoading || isStreaming}
                size="default"
                className="px-6"
              >
                {(isLoading || isStreaming) ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Ask
                    <Send className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
              {/* Clear Chat Button */}
              {messages.length > 0 && (
                <Button
                  onClick={handleClearChat}
                  variant="outline"
                  size="default"
                  className="px-4"
                  title="Clear chat history"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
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
      </div>
    );
  });

SegsChat.displayName = 'SegsChat';
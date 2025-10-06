'use client';

import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Card, Button, Input, ScrollArea, FollowUpQuestions, useSpeechToText, cn } from '@synteraiq/design-system';
import { Send, Loader2, Trash2, ExternalLink, Mic, MicOff } from 'lucide-react';
import { useMutateAskDocuments } from '@/src/features/knowledge/api/useMutateAskQuestion';
import { DocumentViewerSlider } from './DocumentViewerSlider';
import { VoiceInputBar } from '@/src/features/chat/ui/VoiceInputBar';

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
}

export interface SegsChatHandle {
  sendMessage: (message: string) => void;
  clearChat: () => void;
}

export const SegsChat = forwardRef<SegsChatHandle, SegsChatProps>(
  ({ selectedTopics = [], documentIds = [], manualIds = [], documentsData }, ref) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([]);
    const scrollRef = useRef<HTMLDivElement>(null);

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
            citations: response.citations || [],
            follow_up_questions: response.follow_up_questions || []
          };

          setMessages(prev => [...prev, assistantMessage]);
          setFollowUpQuestions(response.follow_up_questions || []);
          setIsLoading(false);
        } else {
          // Simulated response for demo purposes
          setTimeout(() => {
            const assistantMessage: Message = {
              id: `assistant-${Date.now()}`,
              role: 'assistant',
              content: 'A hot work permit is required for any activities involving heat or flames, such as welding or cutting.',
              timestamp: new Date().toISOString(),
              reference: 'Ref: Page 50 of Maintenance Manual AGL System',
              follow_up_questions: [
                'What are the safety requirements for hot work permits?',
                'How long is a hot work permit valid?',
                'Who can authorize a hot work permit?'
              ]
            };

            setMessages(prev => [...prev, assistantMessage]);
            setFollowUpQuestions(assistantMessage.follow_up_questions || []);
            setIsLoading(false);
          }, 1000);
          return; // Exit early to avoid setting isLoading to false twice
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
      <div className="h-full flex flex-col">

        {/* Chat Messages Area */}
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
              {messages.map((message, index) => (
                <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                    {/* Message bubble */}
                    <div className={`rounded-lg px-4 py-3 ${message.role === 'user'
                      ? 'bg-primary text-primary-foreground ml-auto'
                      : 'bg-muted'
                      }`}>
                      <p className="text-sm leading-relaxed">{message.content}</p>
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
                      <span className="text-sm">Searching knowledge base...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t bg-background px-6 py-4">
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
                disabled={isLoading}
              />
              <Button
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
              </Button>
              <Button
                onClick={() => handleSendMessage()}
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
    );
  });

SegsChat.displayName = 'SegsChat';
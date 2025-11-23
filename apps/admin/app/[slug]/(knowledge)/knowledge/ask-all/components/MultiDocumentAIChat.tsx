'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, Button, Input, Badge, ScrollArea, ChatMessages, ChatInput, useSpeechToText, cn } from '@synteraiq/design-system';
import { MessageSquare, Send, Sparkles, FileText, Files, Database, PanelLeftClose, PanelLeftOpen, Mic, MicOff, Edit2, Check, X } from 'lucide-react';
import { useMutateAskDocuments } from '@/src/features/platform/knowledge/api/useMutateAskQuestion';
import { useFetchChatSession } from '@/src/features/platform/knowledge/api/useFetchChatSession';
import { useFetchChatSessions } from '@/src/features/platform/knowledge/api/useFetchChatSessions';
import { useMutateUpdateChatSessionTitle } from '@/src/features/platform/knowledge/api/useMutateUpdateChatSessionTitle';
import { ChatHistorySidebar, type ChatHistory } from './ChatHistorySidebar';
import { VoiceInputBar } from '@/src/features/platform/chat/ui/VoiceInputBar/VoiceInputBar';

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
  quickActions?: Array<{
    id: string;
    label: string;
    userPrompt: string;
  }>;
  workspaceId: string; // Required for chat session management
}

export function MultiDocumentAIChat({
  documents,
  quickActions = [],
  workspaceId
}: MultiDocumentAIChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | undefined>();
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null); // Chat session tracking
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null); // Session to fetch
  const [isListening, setIsListening] = useState(false);
  
  // Title editing state
  const [sessionTitle, setSessionTitle] = useState<string>('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const titleInputRef = useRef<HTMLInputElement>(null);
  
  // Sidebar refresh trigger
  const [shouldRefreshSidebar, setShouldRefreshSidebar] = useState(false);

  const askDocumentsMutation = useMutateAskDocuments();
  const updateTitleMutation = useMutateUpdateChatSessionTitle();
  
  // Fetch session messages when a session is selected
  const { data: sessionData, isLoading: isLoadingSession } = useFetchChatSession(
    selectedSessionId,
    !!selectedSessionId
  );

  // Fetch sessions list to update sidebar
  const { data: sessionsData, refetch: refetchSessions } = useFetchChatSessions(workspaceId, {
    limit: 50,
    enabled: !!workspaceId
  });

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
    // Only initialize if messages are empty
    if (messages.length === 0) {
      const welcomeMessage: Message = {
        id: 'welcome',
        role: 'assistant',
        content: `Hello! I'm ready to help you understand these ${documentCount} documents. I can compare them, find common themes, or answer any questions you have about their content.`,
        timestamp: new Date().toISOString()
      };
      setMessages([welcomeMessage]);
    }

    // Auto-sending disabled - users will manually type their questions
    // if (initialQuestion && !hasAutoSent && messages.length <= 1) {
    //   setHasAutoSent(true);
    //   console.log('Auto-sending initial question:', initialQuestion);
    //   setTimeout(() => {
    //     handleSendMessage(initialQuestion);
    //   }, 500);
    // }
  }, [messages.length]); // Simplified dependencies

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

  // Handle history selection - trigger fetch
  const handleHistorySelect = (history: ChatHistory) => {
    console.log('Selected session:', history.id);
    setSelectedSessionId(history.id); // Trigger fetch
    setCurrentHistoryId(history.id);
    setCurrentSessionId(history.id); // Set the session ID for sending messages
    setSessionTitle(history.title || 'Untitled Chat');
  };

  // Load session messages when sessionData is available
  useEffect(() => {
    if (sessionData?.session) {
      console.log('Loading session messages:', sessionData.session);
      
      // Transform backend messages to local Message format
      const loadedMessages: Message[] = sessionData.session.messages?.map(msg => ({
        id: msg.id,
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
        timestamp: msg.created_at,
        metadata: msg.citation_metadata
      })) || [];

      setMessages(loadedMessages);
      setSessionTitle(sessionData.session.title || 'Untitled Chat');
      console.log('Loaded messages:', loadedMessages.length);
    }
  }, [sessionData]);

  // Focus title input when editing starts
  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  // Handle new chat
  const handleNewChat = () => {
    setMessages([]);
    setCurrentHistoryId(undefined);
    setCurrentSessionId(null); // Reset session ID for new chat
    setSelectedSessionId(null); // Clear selected session
    setSessionTitle('');
    setIsEditingTitle(false);
  };

  // Handle title edit
  const handleStartEditTitle = () => {
    if (currentSessionId) {
      setEditedTitle(sessionTitle);
      setIsEditingTitle(true);
    }
  };

  const handleCancelEditTitle = () => {
    setIsEditingTitle(false);
    setEditedTitle('');
  };

  const handleSaveTitle = async () => {
    if (!currentSessionId || !editedTitle.trim()) {
      return;
    }

    try {
      const response = await updateTitleMutation.mutateAsync({
        sessionId: currentSessionId,
        request: { title: editedTitle.trim() }
      });

      // Update local title
      setSessionTitle(response.session.title || editedTitle.trim());
      setIsEditingTitle(false);
      setEditedTitle('');

      // Trigger sidebar refresh
      setShouldRefreshSidebar(true);
    } catch (error) {
      console.error('Failed to update title:', error);
      alert('Failed to update title. Please try again.');
    }
  };

  // Handle sidebar refresh completion
  const handleSidebarRefreshComplete = () => {
    setShouldRefreshSidebar(false);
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
        max_results: 10, // More results for multiple documents
        chat_session_id: currentSessionId // Include current session ID (null for first message)
      });

      // Store the session ID from backend response
      if (response.chat_session_id) {
        const isNewSession = !currentSessionId;
        setCurrentSessionId(response.chat_session_id);
        
        // Also set as current history ID for UI highlighting
        if (!currentHistoryId) {
          setCurrentHistoryId(response.chat_session_id);
        }

        // If this is a new session, fetch its details and update sidebar
        if (isNewSession) {
          console.log('New session created:', response.chat_session_id);
          
          // Trigger sidebar refresh immediately
          setShouldRefreshSidebar(true);
          
          // Poll for title update after backend generates it
          setTimeout(() => {
            setShouldRefreshSidebar(true);
          }, 3000);
        }
      }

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
        workspaceId={workspaceId}
        onNewChat={handleNewChat}
        shouldRefresh={shouldRefreshSidebar}
        onRefreshComplete={handleSidebarRefreshComplete}
      />

      {/* Main Chat Area */}
      <div className="flex flex-col flex-1">
        {/* Header */}
        <div className="px-4 py-3 border-b bg-background">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 flex-1">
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
              <div className="flex-1">
                {/* Show editable title if session exists */}
                {currentSessionId && sessionTitle ? (
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Files className="h-4 w-4 text-primary" />
                      {isEditingTitle ? (
                        <div className="flex items-center gap-2">
                          <Input
                            ref={titleInputRef}
                            value={editedTitle}
                            onChange={(e) => setEditedTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleSaveTitle();
                              } else if (e.key === 'Escape') {
                                handleCancelEditTitle();
                              }
                            }}
                            className="h-7 text-sm font-semibold max-w-xs"
                            placeholder="Enter session title"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleSaveTitle}
                            className="h-6 w-6 p-0"
                            disabled={updateTitleMutation.isPending}
                          >
                            <Check className="h-3 w-3 text-green-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleCancelEditTitle}
                            className="h-6 w-6 p-0"
                          >
                            <X className="h-3 w-3 text-destructive" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 group">
                          <h2 className="text-sm font-semibold text-foreground">{sessionTitle}</h2>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleStartEditTitle}
                            className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Analyzing {documentCount} document{documentCount !== 1 ? 's' : ''}
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Files className="h-4 w-4 text-primary" />
                      <h2 className="text-sm font-semibold text-foreground">Multi-Document Assistant</h2>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Analyzing {documentCount} documents
                    </p>
                  </div>
                )}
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
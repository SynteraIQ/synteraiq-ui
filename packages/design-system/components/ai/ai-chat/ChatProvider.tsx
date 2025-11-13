'use client';

import React, { createContext, useCallback, useContext, useState, useEffect } from 'react';
import { ChatAgent, Message, ChatResponse, ChatResponseData, BaseComponentSchema } from './chat.types';
import { BookOpen, ChartArea, Sparkle } from 'lucide-react';
import { BudgetSummary } from '../../data/BudgetSummary';
import { DocumentDownloadCard } from '../../content/DocumentDownloadCard';

interface UseAIChatOptions {
  apiUrl?: string;
  sessionId?: string;
  handleFetch?: (params: {
    message: string;
    agent_type: string;
    session_id?: string;
    context?: any;
  }) => Promise<ChatResponse>;
  onNewChat?: () => void; // Callback when user starts a new chat session
}


export interface ChatContextType {
  // State
  DEFAULT_AGENT: ChatAgent;
  agents: ChatAgent[];
  availableModels: string[];
  selectedAgent: ChatAgent | undefined;
  selectedModel: string;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  sessionId: string | undefined;
  showChat: boolean;
  isOpen: boolean,
  isFloating: boolean

  // Actions
  sendMessage: (message: string) => Promise<void>;
  clearMessages: () => void;
  resetSession: () => void;
  appendMessage: (message: string | React.ReactNode, role?: 'user' | 'bot', withTimeout?: boolean) => Promise<void>;
  setShowChat: (show: boolean) => void;
  setIsOpen: (show: boolean) => void;
  setIsFloating: (floating: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setSelectedAgent: (selectedAgent?: ChatAgent) => void;
  setSelectedModel: (model: string) => void;
  setAgents: (agents: ChatAgent[]) => void;
  setAvailableModels: (models: string[]) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const DEFAULT_AGENT: ChatAgent = {
  mode: 'general',
  name: "General",
  welcomeMessage: "How can I help you today?",
  description: "General Chat Assistant",
  styling: {
    icon: <Sparkle className="w-6 h-6" />,
  },
  suggestedTopics: [
    {
      title: "Learning & Research",
      description: "Explain concepts, answer questions, research topics",
      icon: <BookOpen className="w-6 h-6" />
    },
    {
      title: "Financing & Capex",
      description: "Explain financing and capex",
      icon: <ChartArea className="w-6 h-6" />
    }
  ]
}

let messageCounter = 0;

function useHandleAIChat(options: UseAIChatOptions = {}) {
  const { apiUrl = 'http://localhost:8000/api/v1/chat/message', sessionId: initialSessionId, handleFetch, onNewChat } = options;
  console.log('useHandleAIChat initialized with handleFetch:', !!handleFetch);

  const [selectedAgent, setSelectedAgent] = useState<ChatAgent | undefined>(undefined);
  const [agents, setAgents] = useState<ChatAgent[]>([DEFAULT_AGENT]);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('Claude Opus 4.1');
  const [isOpen, setIsOpen] = useState(true);
  const [isFloating, setIsFloating] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(initialSessionId);
  const [error, setError] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);

  // Storage key for persisting messages
  const STORAGE_KEY = 'synteraiq-chat-messages';

  // Load messages from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Only restore text messages, not components (they can't be serialized)
        const restoredMessages = parsed.map((msg: any) => ({
          ...msg,
          component: undefined, // Clear components as they can't be persisted
        }));
        setMessages(restoredMessages);
        console.log('ChatProvider: Restored messages from localStorage:', restoredMessages.length);
      }
    } catch (error) {
      console.error('Failed to load messages from localStorage:', error);
    }
  }, []);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (messages.length > 0) {
      try {
        // Serialize messages without React components
        const serializable = messages.map(msg => ({
          id: msg.id,
          text: msg.text,
          sender: msg.sender,
          timestamp: msg.timestamp,
          dynamicSchema: msg.dynamicSchema,
          dynamicSchemas: msg.dynamicSchemas,
          dynamicMeta: msg.dynamicMeta,
          dynamicStatus: msg.dynamicStatus,
          dynamicError: msg.dynamicError,
          // Exclude 'component' as it contains React elements
        }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
        console.log('ChatProvider: Saved messages to localStorage:', serializable.length);
      } catch (error) {
        console.error('Failed to save messages to localStorage:', error);
      }
    }
  }, [messages]);


  const sendMessage = useCallback(async (messageText: string) => {
    console.log('sendMessage called with text:', messageText);
    console.log('handleFetch available in sendMessage:', !!handleFetch);

    if (!messageText.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}-${++messageCounter}`,
      text: messageText,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);
    setShowChat(true);  // Make sure chat panel is visible
    setIsOpen(true);    // Make sure chat is open

    try {
      let data: ChatResponse;

      if (handleFetch) {
        console.log('ChatProvider: Using custom handleFetch');
        console.log('About to call handleFetch with message:', messageText);
        console.log('handleFetch function:', handleFetch.toString().substring(0, 100));
        // Use the provided fetch handler
        try {
          data = await handleFetch({
            message: messageText,
            agent_type: selectedAgent?.mode || 'general',
            session_id: sessionId,
            context: {
              current_page: window.location.pathname
            }
          });
          console.log('handleFetch returned data:', data);
        } catch (fetchError) {
          console.error('handleFetch threw error:', fetchError);
          throw fetchError;
        }
      } else {
        console.log('ChatProvider: No handleFetch provided, using default endpoint:', apiUrl);
        // Fallback to direct fetch
        const token = localStorage.getItem('token');

        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : '',
          },
          body: JSON.stringify({
            message: messageText,
            agent_type: selectedAgent?.mode || 'general',
            session_id: sessionId,
            context: {
              current_page: window.location.pathname
            }
          }),
        });

        if (!response.ok) {
          // Handle specific error cases
          if (response.status === 401) {
            throw new Error('Authentication required. Please log in again.');
          } else if (response.status === 500) {
            throw new Error('Server error. Please try again later.');
          } else {
            throw new Error(`Request failed with status: ${response.status}`);
          }
        }

        data = await response.json();
      }

      console.log('ChatProvider: Received data from handleFetch:', JSON.stringify(data, null, 2));

      if (!data.success) {
        console.error('ChatProvider: Response marked as unsuccessful');
        throw new Error('API returned unsuccessful response');
      }

      console.log('ChatProvider: Processing successful response');

      // Handle structured data and create appropriate components
      let component: React.ReactNode = undefined;
      let dynamicSchema: BaseComponentSchema | undefined;
      let dynamicSchemas: BaseComponentSchema[] | undefined;
      let dynamicMeta: Record<string, unknown> | undefined;
      let dynamicStatus: string | undefined;
      let dynamicError: string | undefined;

      // Check for dynamic_components array from backend
      if (data.response.dynamic_components && Array.isArray(data.response.dynamic_components) && data.response.dynamic_components.length > 0) {
        dynamicSchemas = data.response.dynamic_components;
        dynamicStatus = 'rendered';
      }

      if (data.response.data) {
        const responseData = data.response.data as any;
        switch (responseData.type) {
          case 'navigation':
            // Handle navigation action from backend
            const { path, message: navMessage } = responseData.payload;
            if (path) {
              // Navigate to the specified path
              setTimeout(() => {
                window.location.href = path;
              }, 500); // Small delay to show the response first
            }
            break;
          case 'budget_summary':
            component = <BudgetSummary {...responseData.payload} />;
            break;
          case 'sow_project_selector':
            // SOW project selector component
            component = responseData.component;
            break;
          case 'proposal_doc_selector':
            // Proposal document selector component
            component = responseData.component;
            break;
          case 'sow_document':
            // SOW document ready for download
            const { document_url, document_name, file_size, preview } = responseData.payload;
            component = (
              <DocumentDownloadCard
                documentUrl={document_url}
                documentName={document_name}
                fileSize={file_size}
                preview={preview}
              />
            );
            break;
          case 'proposal_downloader':
            // Proposal downloader component
            component = responseData.component;
            break;
          case 'attachments_downloader':
            // Proposal attachments downloader component
            component = responseData.component;
            break;
          case 'dynamic_component':
            // Prefer schema-based rendering downstream; keep optional component for legacy
            component = responseData.component;
            dynamicSchema = (responseData.schema as BaseComponentSchema | undefined)
              ?? (responseData.payload && typeof responseData.payload === 'object'
                ? (responseData.payload as Record<string, unknown>).schema as BaseComponentSchema | undefined
                : undefined);
            dynamicMeta = responseData.meta;
            dynamicStatus = typeof responseData.status === 'string' ? responseData.status : undefined;
            dynamicError = typeof responseData.error === 'string' ? responseData.error : undefined;
            break;
          case 'workflow_viewer':
            // Proposal workflow viewer component
            component = responseData.component;
            break;
          case 'workflow_status_display':
            // Conversational workflow status display
            component = responseData.component;
            break;
          case 'proposal_list_for_workflow':
            // Proposal list when asking for workflow status
            component = responseData.component;
            break;
          // Add more component types here as needed
          default:
            console.warn('Unknown data type:', responseData.type);
        }
      }

      if (dynamicSchema && !dynamicStatus) {
        dynamicStatus = 'rendered';
      }

      const metadata = data.response.metadata as Record<string, unknown> | undefined;
      const metadataStatus = metadata && typeof metadata.dynamic_component_status === 'string'
        ? metadata.dynamic_component_status as string
        : undefined;
      const metadataError = metadata && typeof metadata.dynamic_component_error === 'string'
        ? metadata.dynamic_component_error as string
        : undefined;

      const botMessage: Message = {
        id: data.response.id,
        text: data.response.text,
        component,
        sender: 'bot',
        timestamp: data.response.timestamp,
        dynamicSchema,
        dynamicSchemas,
        dynamicMeta,
        dynamicStatus: dynamicStatus || metadataStatus,
        dynamicError: dynamicError || metadataError,
      };

      console.log('ChatProvider: Creating bot message:', botMessage);

      setMessages(prev => {
        const newMessages = [...prev, botMessage];
        console.log('ChatProvider: Updated messages array:', newMessages);
        return newMessages;
      });
      setSessionId(data.session_id);

    } catch (err) {
      console.error('Failed to send message:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);

      const errorBotMessage: Message = {
        id: `error-${Date.now()}-${++messageCounter}`,
        text: `I'm sorry, I'm having trouble processing your request right now. Error: ${errorMessage}. Please try again or contact support if the issue persists.`,
        sender: 'bot',
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, errorBotMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl, sessionId, selectedAgent, handleFetch]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setSessionId(undefined);
    setError(null);
    // Clear persisted messages from localStorage
    localStorage.removeItem(STORAGE_KEY);
    console.log('ChatProvider: Cleared messages from localStorage');
  }, []);

  const resetSession = useCallback(() => {
    clearMessages();
    setSessionId(undefined);
    // Call the onNewChat callback if provided
    if (onNewChat) {
      onNewChat();
    }
  }, [clearMessages, onNewChat]);

  const appendMessage = useCallback(async (messageValue: string | React.ReactNode, role: 'user' | 'bot' = 'bot') => {
    const message: Message = {
      id: `${role}-${Date.now()}-${++messageCounter}`,
      text: typeof messageValue === 'string' ? messageValue : '',
      component: typeof messageValue !== 'string' ? messageValue : undefined,
      sender: role,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, message]);
    setShowChat(true);


  }, []);


  const value = {
    agents,
    DEFAULT_AGENT,
    selectedAgent,
    selectedModel,
    showChat,
    messages,
    isLoading,
    error,
    sessionId,
    isOpen,
    isFloating,
    setAgents,
    setSelectedAgent,
    setSelectedModel,
    appendMessage,
    sendMessage,
    clearMessages,
    resetSession,
    setShowChat,
    setIsOpen,
    setIsFloating,
    setIsLoading,
    availableModels,
    setAvailableModels,
  };

  return value;
}

interface ChatProviderProps {
  children: React.ReactNode;
  handleFetch?: (params: {
    message: string;
    agent_type: string;
    session_id?: string;
    context?: any;
  }) => Promise<ChatResponse>;
  onNewChat?: () => void; // Callback when user starts a new chat session
}

export function ChatProvider({ children, handleFetch, onNewChat }: ChatProviderProps) {
  const chatState = useHandleAIChat({ handleFetch, onNewChat });

  return (
    <ChatContext.Provider value={chatState}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}


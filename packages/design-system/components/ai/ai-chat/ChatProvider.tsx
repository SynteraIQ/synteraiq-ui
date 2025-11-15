'use client';

import React, { createContext, useCallback, useContext, useState, useEffect, useMemo } from 'react';
import { ChatAgent, Message, ChatResponse, ChatResponseData, BaseComponentSchema, ConversationSummary, ChatSuggestion } from './chat.types';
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
  conversations: ConversationSummary[];
  activeConversationId?: string | null;
  chatSuggestions: ChatSuggestion[];
  chatContext: string;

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
  startConversation: (title?: string) => void;
  loadConversation: (id: string) => void;
  renameConversation: (id: string, title: string) => void;
  matchSuggestions: (query: string) => ChatSuggestion[];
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

interface StoredConversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  lastMessage?: string;
  sessionId?: string;
  messages: Message[];
}

const CONVERSATIONS_STORAGE_KEY = 'synteraiq-chat-conversations';
const ACTIVE_CONVERSATION_STORAGE_KEY = 'synteraiq-chat-active-id';

const generateConversationId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `chat-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const SUGGESTION_CATALOG: ChatSuggestion[] = [
  {
    id: 'budget-summary',
    title: 'Budget summary',
    description: 'Department-wise allocation vs spend',
    prompt: 'Show me the latest CapEx budget summary with department totals and available amounts.',
    contexts: ['capex', 'proposal', 'budget'],
    keywords: ['budget', 'summary', 'allocation'],
  },
  {
    id: 'department-variance',
    title: 'Department variance',
    description: 'Identify over/under spending teams',
    prompt: 'Which departments are over or under their allocated CapEx budgets this quarter?',
    contexts: ['budget', 'capex'],
    keywords: ['department', 'variance', 'over', 'under'],
  },
  {
    id: 'pending-approvals',
    title: 'Pending approvals',
    description: 'See approvals queue',
    prompt: 'List the pending CapEx approvals assigned to me along with proposal names and amounts.',
    contexts: ['approval', 'proposal', 'capex'],
    keywords: ['pending', 'approval', 'queue'],
  },
  {
    id: 'project-status',
    title: 'Project status summary',
    description: 'AOP / project health overview',
    prompt: 'Give me a status summary for the current AOP projects with counts by status and total budget impact.',
    contexts: ['aop', 'project'],
    keywords: ['status', 'project', 'summary'],
  },
  {
    id: 'workspace-spend',
    title: 'Workspace spend vs plan',
    description: 'Overall CapEx utilization',
    prompt: 'What is the total CapEx spend vs plan for this workspace, and how much budget remains?',
    contexts: ['capex', 'budget'],
    keywords: ['spend', 'plan', 'workspace'],
  },
  {
    id: 'proposal-insights',
    title: 'Proposal insights',
    description: 'Top risks or delays',
    prompt: 'Highlight any CapEx proposals that are delayed, at risk, or awaiting additional info.',
    contexts: ['proposal'],
    keywords: ['proposal', 'insight', 'delay', 'risk'],
  },
];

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
  const [conversations, setConversations] = useState<Record<string, StoredConversation>>({});
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [currentPath, setCurrentPath] = useState<string>('');

  const persistConversations = useCallback((data: Record<string, StoredConversation>) => {
    try {
      localStorage.setItem(CONVERSATIONS_STORAGE_KEY, JSON.stringify(data));
    } catch (storageError) {
      console.error('Failed to persist conversations', storageError);
    }
  }, []);

  const persistActiveConversation = useCallback((conversationId: string) => {
    try {
      localStorage.setItem(ACTIVE_CONVERSATION_STORAGE_KEY, conversationId);
    } catch (storageError) {
      console.error('Failed to persist active conversation id', storageError);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const updatePath = () => setCurrentPath(window.location.pathname);
    updatePath();
    window.addEventListener('popstate', updatePath);
    return () => {
      window.removeEventListener('popstate', updatePath);
    };
  }, []);

  const resolveContextFromPath = useCallback((path?: string) => {
    if (!path) {
      return 'general';
    }
    const normalized = path.toLowerCase();
    if (normalized.includes('approval')) return 'approval';
    if (normalized.includes('budget')) return 'budget';
    if (normalized.includes('aop')) return 'aop';
    if (normalized.includes('project')) return 'project';
    if (normalized.includes('proposal')) return 'proposal';
    return 'general';
  }, []);

  const currentChatContext = useMemo(() => {
    if (selectedAgent?.mode) {
      const map: Record<string, string> = {
        proposal: 'proposal',
        approval: 'approval',
        aop: 'aop',
        project: 'project',
        finance: 'budget',
        capex: 'capex',
        budget: 'budget',
      };
      const mapped = map[selectedAgent.mode.toLowerCase()];
      if (mapped) {
        return mapped;
      }
    }
    if (currentPath) {
      return resolveContextFromPath(currentPath);
    }
    return 'general';
  }, [selectedAgent, currentPath, resolveContextFromPath]);

  const contextSuggestions = useMemo(() => {
    const normalized = currentChatContext || 'general';
    return SUGGESTION_CATALOG.filter((suggestion) => {
      if (!suggestion.contexts || suggestion.contexts.length === 0) {
        return true;
      }
      return suggestion.contexts.includes(normalized);
    });
  }, [currentChatContext]);

  const matchSuggestions = useCallback(
    (query: string) => {
      const normalized = query.trim().toLowerCase();
      if (!normalized) {
        return contextSuggestions;
      }
      return contextSuggestions.filter((suggestion) => {
        if (suggestion.title.toLowerCase().includes(normalized)) {
          return true;
        }
        if (suggestion.prompt.toLowerCase().includes(normalized)) {
          return true;
        }
        if (suggestion.keywords?.some((keyword) => keyword.toLowerCase().includes(normalized))) {
          return true;
        }
        return false;
      });
    },
    [contextSuggestions],
  );

  // Load conversations/messages from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CONVERSATIONS_STORAGE_KEY);
      const storedActiveId = localStorage.getItem(ACTIVE_CONVERSATION_STORAGE_KEY);
      if (stored) {
        const parsed: Record<string, StoredConversation> = JSON.parse(stored);
        setConversations(parsed);
        const candidateId = storedActiveId && parsed[storedActiveId] ? storedActiveId : Object.keys(parsed)[0];
        if (candidateId) {
          setActiveConversationId(candidateId);
          const restoredMessages = (parsed[candidateId].messages || []).map(msg => ({
            ...msg,
            component: undefined,
          }));
          setMessages(restoredMessages);
          setSessionId(parsed[candidateId].sessionId);
          return;
        }
      }
    } catch (storageError) {
      console.error('Failed to load conversations from localStorage:', storageError);
    }

    // Initialize with a default conversation if none are stored
    const newId = generateConversationId();
    const now = new Date().toISOString();
    const initialConversation: StoredConversation = {
      id: newId,
      title: 'New chat',
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    const initialMap = { [newId]: initialConversation };
    setConversations(initialMap);
    setActiveConversationId(newId);
    persistConversations(initialMap);
    persistActiveConversation(newId);
  }, [persistConversations, persistActiveConversation]);

  useEffect(() => {
    if (!activeConversationId) return;

    setConversations(prev => {
      const existing = prev[activeConversationId] ?? {
        id: activeConversationId,
        title: 'New chat',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [],
      };
      const lastText = [...messages].reverse().find(msg => msg.text)?.text || existing.lastMessage || '';
      const firstUserMessage = messages.find(msg => msg.sender === 'user' && msg.text)?.text;

      const updated: StoredConversation = {
        ...existing,
        messages,
        sessionId,
        lastMessage: lastText,
        updatedAt: new Date().toISOString(),
      };

      if ((!existing.title || existing.title === 'New chat') && firstUserMessage) {
        updated.title = firstUserMessage.length > 48 ? `${firstUserMessage.slice(0, 48)}…` : firstUserMessage;
      }

      const next = { ...prev, [activeConversationId]: updated };
      persistConversations(next);
      return next;
    });
  }, [messages, sessionId, activeConversationId, persistConversations]);

  const startConversation = useCallback((title?: string) => {
    const newId = generateConversationId();
    const now = new Date().toISOString();
    const displayTitle = title?.trim() ? title.trim() : 'New chat';
    const conversation: StoredConversation = {
      id: newId,
      title: displayTitle,
      createdAt: now,
      updatedAt: now,
      messages: [],
    };

    setConversations(prev => {
      const next = { ...prev, [newId]: conversation };
      persistConversations(next);
      return next;
    });
    setActiveConversationId(newId);
    persistActiveConversation(newId);
    setMessages([]);
    setSessionId(undefined);
    setError(null);
    if (onNewChat) {
      onNewChat();
    }
  }, [persistConversations, persistActiveConversation, onNewChat]);

  const loadConversation = useCallback((conversationId: string) => {
    const target = conversations[conversationId];
    if (!target) {
      return;
    }
    setActiveConversationId(conversationId);
    persistActiveConversation(conversationId);
    const restoredMessages = (target.messages || []).map(msg => ({
      ...msg,
      component: undefined,
    }));
    setMessages(restoredMessages);
    setSessionId(target.sessionId);
    setError(null);
    setShowChat(true);
  }, [conversations, persistActiveConversation]);

  const renameConversation = useCallback((conversationId: string, title: string) => {
    setConversations(prev => {
      const target = prev[conversationId];
      if (!target) {
        return prev;
      }
      const updated: StoredConversation = {
        ...target,
        title: title.trim() ? title.trim() : target.title,
        updatedAt: new Date().toISOString(),
      };
      const next = { ...prev, [conversationId]: updated };
      persistConversations(next);
      return next;
    });
  }, [persistConversations]);

  const conversationSummaries = useMemo<ConversationSummary[]>(() => {
    return Object.values(conversations)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .map(({ id, title, updatedAt, lastMessage }) => ({
        id,
        title,
        updatedAt,
        lastMessage,
      }));
  }, [conversations]);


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
  }, []);

  const resetSession = useCallback(() => {
    startConversation();
  }, [startConversation]);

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
    conversations: conversationSummaries,
    activeConversationId,
    chatSuggestions: contextSuggestions,
    chatContext: currentChatContext,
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
    startConversation,
    loadConversation,
    renameConversation,
    matchSuggestions,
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


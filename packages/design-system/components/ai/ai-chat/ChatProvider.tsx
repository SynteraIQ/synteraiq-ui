'use client';

import React, { createContext, useCallback, useContext, useState, useEffect, useMemo } from 'react';
import { ChatAgent, Message, ChatResponse, ChatResponseData, BaseComponentSchema, ConversationSummary, ChatSuggestion, StreamingChatChunk } from './chat.types';
import { BookOpen, ChartArea, Sparkle } from 'lucide-react';
import { BudgetSummary } from '../../data/BudgetSummary';
import { DocumentDownloadCard } from '../../content/DocumentDownloadCard';
import type { RowChatContext } from '../../iq/iq-panel/components/chat-context.types';

/**
 * Parse SSE line to extract JSON data.
 * Defined outside the hook to avoid recreation on every render.
 */
const parseSSELine = (line: string): StreamingChatChunk | null => {
  if (!line.startsWith('data: ')) return null;
  try {
    const jsonStr = line.slice(6); // Remove 'data: ' prefix
    return JSON.parse(jsonStr) as StreamingChatChunk;
  } catch {
    console.warn('Failed to parse SSE line:', line);
    return null;
  }
};

interface BackendSession {
  id: string;
  title?: string;
  created_at?: string;
  updated_at?: string;
  context_metadata?: Record<string, unknown>;
  messages?: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    created_at?: string;
  }>;
}

interface UseAIChatOptions {
  apiUrl?: string;
  sessionId?: string;
  /** When false, no chat UI/API usage: no persistence, no sendMessage, no context sessions (handover / chat-off builds). */
  enableChat?: boolean;
  enableStreaming?: boolean; // Enable streaming mode for chat
  handleFetch?: (params: {
    message: string;
    session_id?: string;
    context?: any;
  }) => Promise<ChatResponse>;
  handleStreamFetch?: (params: {
    message: string;
    session_id?: string;
    context?: any;
  }) => Promise<Response>; // Returns raw Response for SSE streaming
  handleOpenContextSession?: (params: {
    context_type: string;
    context_id: string;
    title?: string;
    metadata?: Record<string, unknown>;
  }) => Promise<{
    session: {
      id: string;
      title?: string;
      created_at?: string;
      updated_at?: string;
      context_metadata?: Record<string, unknown>;
    };
    suggestions?: string[];
    context?: Record<string, unknown>;
  }>;
  onNewChat?: () => void; // Callback when user starts a new chat session
  // Backend session operations
  onFetchSessions?: () => Promise<{ sessions: BackendSession[]; total: number }>;
  onDeleteSession?: (sessionId: string) => Promise<void>;
  onClearAllSessions?: () => Promise<void>;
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
  isStreaming: boolean; // True when streaming response is in progress
  streamingText: string; // Current accumulated text during streaming
  error: string | null;
  sessionId: string | undefined;
  showChat: boolean;
  isOpen: boolean,
  isFloating: boolean
  conversations: ConversationSummary[];
  activeConversationId?: string | null;
  chatSuggestions: ChatSuggestion[];
  chatContext: string;
  conversationMeta?: ConversationContextMeta | null;
  rowContext?: RowChatContext | null;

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
  startConversation: (title?: string, context?: ConversationContextMeta | null) => void;
  loadConversation: (id: string) => void;
  renameConversation: (id: string, title: string) => void;
  matchSuggestions: (query: string) => ChatSuggestion[];
  setConversationMeta: (meta: ConversationContextMeta | null) => void;
  openContextSession?: (context: RowChatContext) => Promise<void>;
  clearContextSession?: () => void;
  // Clear functions
  clearCurrentConversation: () => Promise<void>;
  clearAllConversations: () => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  isLoadingSessions: boolean;
  refreshSessions: () => Promise<void>;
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

type ConversationContextMeta = RowChatContext;

interface StoredConversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  lastMessage?: string;
  sessionId?: string;
  messages: Message[];
  contextType?: string;
  contextId?: string;
  contextLabel?: string;
  contextSubtitle?: string;
  contextMetadata?: Record<string, unknown>;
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
  // Budget suggestions
  {
    id: 'department-budget-summary',
    title: 'Department Budget Summary',
    description: 'View budget breakdown by department',
    prompt: 'Show me the department budget summary',
    contexts: ['budget'],
    keywords: ['department', 'budget', 'summary', 'breakdown'],
  },
  {
    id: 'budget-alerts',
    title: 'Budget Alerts',
    description: 'See over-budget departments and warnings',
    prompt: 'Show budget alerts and warnings',
    contexts: ['budget'],
    keywords: ['budget', 'alerts', 'warnings', 'over-budget'],
  },
  {
    id: 'compare-departments',
    title: 'Compare Departments',
    description: 'Side-by-side department comparison',
    prompt: 'Compare budget utilization across departments',
    contexts: ['budget'],
    keywords: ['compare', 'departments', 'utilization'],
  },
  {
    id: 'budget-trends',
    title: 'Budget Trends',
    description: 'Analyze spending patterns over time',
    prompt: 'Show budget spending trends',
    contexts: ['budget'],
    keywords: ['budget', 'trends', 'spending', 'patterns'],
  },
  {
    id: 'movement-history',
    title: 'Movement History',
    description: 'View budget changes and transfers',
    prompt: 'Show budget movement history',
    contexts: ['budget'],
    keywords: ['movement', 'history', 'changes', 'transfers'],
  },
  {
    id: 'budget-fiscal-years',
    title: 'Compare Fiscal Years',
    description: 'Year-over-year budget comparison',
    prompt: 'Compare budgets across fiscal years',
    contexts: ['budget', 'aop'],
    keywords: ['fiscal', 'years', 'compare', 'year-over-year'],
  },
  // Proposal suggestions
  {
    id: 'pending-proposals',
    title: 'Show Pending Proposals',
    description: 'View proposals awaiting approval',
    prompt: 'Show pending proposals',
    contexts: ['proposal'],
    keywords: ['pending', 'proposals', 'awaiting'],
  },
  {
    id: 'approval-status',
    title: 'Approval Status',
    description: 'View current approval progress',
    prompt: 'Show proposal approval status',
    contexts: ['proposal'],
    keywords: ['approval', 'status', 'progress'],
  },
  {
    id: 'proposal-insights',
    title: 'Proposal insights',
    description: 'Top risks or delays',
    prompt: 'Highlight any CapEx proposals that are delayed, at risk, or awaiting additional info.',
    contexts: ['proposal'],
    keywords: ['proposal', 'insight', 'delay', 'risk'],
  },
  // Approval suggestions
  {
    id: 'sla-overdue',
    title: 'SLA Overdue',
    description: 'Approvals exceeding SLA timelines',
    prompt: 'Show SLA overdue approvals',
    contexts: ['approval'],
    keywords: ['sla', 'overdue', 'timeline'],
  },
  {
    id: 'on-hold',
    title: 'On Hold Items',
    description: 'Items on hold that can be released',
    prompt: 'Show on hold approvals',
    contexts: ['approval'],
    keywords: ['on hold', 'hold', 'release'],
  },
  {
    id: 'approval-summary',
    title: 'Approval Summary',
    description: 'Overview of pending workload',
    prompt: 'Show my approval summary',
    contexts: ['approval'],
    keywords: ['approval', 'summary', 'pending', 'workload'],
  },
  {
    id: 'pending-approvals',
    title: 'Pending approvals',
    description: 'See approvals queue',
    prompt: 'List the pending CapEx approvals assigned to me along with proposal names and amounts.',
    contexts: ['approval'],
    keywords: ['pending', 'approval', 'queue'],
  },
  // AOP suggestions
  {
    id: 'upload-insights',
    title: 'Upload Insights',
    description: 'View upload summary and metrics',
    prompt: 'Show upload insights and summary',
    contexts: ['aop'],
    keywords: ['upload', 'insights', 'summary'],
  },
  {
    id: 'budget-analysis',
    title: 'Budget Analysis',
    description: 'Analyze budgets and variances',
    prompt: 'Show budget analysis and variance',
    contexts: ['aop'],
    keywords: ['budget', 'analysis', 'variance'],
  },
  {
    id: 'view-upload-history',
    title: 'Upload History',
    description: 'View all AOP upload records',
    prompt: 'Show AOP upload history',
    contexts: ['aop'],
    keywords: ['upload', 'history', 'records'],
  },
  // Project suggestions
  {
    id: 'project-status',
    title: 'Project status summary',
    description: 'AOP / project health overview',
    prompt: 'Give me a status summary for the current AOP projects with counts by status and total budget impact.',
    contexts: ['aop', 'project'],
    keywords: ['status', 'project', 'summary'],
  },
  // Workflow suggestions
  {
    id: 'view-workflow-runs',
    title: 'View Runs',
    description: 'View workflow run history and status',
    prompt: 'Show workflow execution history',
    contexts: ['workflow'],
    keywords: ['workflow', 'runs', 'execution', 'history'],
  },
  {
    id: 'workflow-templates',
    title: 'Workflow Templates',
    description: 'Browse workflow templates',
    prompt: 'Show workflow templates and best practices',
    contexts: ['workflow'],
    keywords: ['workflow', 'templates', 'best practices'],
  },
  {
    id: 'workflow-optimization',
    title: 'Optimize Workflows',
    description: 'Get workflow optimization suggestions',
    prompt: 'Analyze workflows for optimization opportunities',
    contexts: ['workflow'],
    keywords: ['workflow', 'optimization', 'suggestions'],
  },
];

/**
 * Derive page type from pathname.
 * 
 * Returns:
 * - "list" for list pages (e.g., /proposals, /aop, /users)
 * - "detail" for detail pages (e.g., /proposals/[id], /users/[id])
 * - "general" for other pages
 */
function _derivePageType(pathname: string): string {
  if (!pathname) return 'general';
  
  // Check for detail pages (contain UUID pattern or [id] segments)
  const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  if (uuidPattern.test(pathname)) {
    return 'detail';
  }
  
  // Check for common list page patterns
  const listPagePatterns = [
    '/proposals',
    '/approvals',
    '/aop',
    '/projects',
    '/budget',
    '/users',
    '/roles',
    '/departments',
    '/business-roles',
    '/platform-roles',
    '/audit',
  ];
  
  // Check if pathname ends with a list page pattern
  if (listPagePatterns.some(pattern => pathname.endsWith(pattern))) {
    return 'list';
  }
  
  // Default to general
  return 'general';
}

function useHandleAIChat(options: UseAIChatOptions = {}) {
  const {
    apiUrl = 'http://localhost:8000/api/v1/chat/message',
    sessionId: initialSessionId,
    enableChat = true,
    enableStreaming = true, // Default to streaming mode
    handleFetch,
    handleStreamFetch,
    handleOpenContextSession,
    onNewChat,
    onFetchSessions,
    onDeleteSession,
    onClearAllSessions,
  } = options;
  console.log('useHandleAIChat initialized with handleFetch:', !!handleFetch, 'streaming:', enableStreaming);

  const [selectedAgent, setSelectedAgent] = useState<ChatAgent | undefined>(undefined);
  const [agents, setAgents] = useState<ChatAgent[]>([DEFAULT_AGENT]);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('Claude Opus 4.1');
  const [isOpen, setIsOpen] = useState(true);
  const [isFloating, setIsFloating] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState<string>('');
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(initialSessionId);
  const [error, setError] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [conversations, setConversations] = useState<Record<string, StoredConversation>>({});
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [currentPath, setCurrentPath] = useState<string>('');
  const [rowContext, setRowContext] = useState<RowChatContext | null>(null);
  const [overrideSuggestions, setOverrideSuggestions] = useState<ChatSuggestion[] | null>(null);

  const contextSessionUrl = useMemo(() => {
    if (!apiUrl) {
      return '/api/v1/chat/context-session';
    }
    if (apiUrl.includes('/chat/message')) {
      return apiUrl.replace(/\/chat\/message.*$/, '/chat/context-session');
    }
    const trimmed = apiUrl.endsWith('/') ? apiUrl.slice(0, -1) : apiUrl;
    return `${trimmed}/chat/context-session`;
  }, [apiUrl]);

  const persistConversations = useCallback((data: Record<string, StoredConversation>) => {
    if (!enableChat) return;
    try {
      localStorage.setItem(CONVERSATIONS_STORAGE_KEY, JSON.stringify(data));
    } catch (storageError) {
      console.error('Failed to persist conversations', storageError);
    }
  }, [enableChat]);

  const persistActiveConversation = useCallback((conversationId: string) => {
    if (!enableChat) return;
    try {
      localStorage.setItem(ACTIVE_CONVERSATION_STORAGE_KEY, conversationId);
    } catch (storageError) {
      console.error('Failed to persist active conversation id', storageError);
    }
  }, [enableChat]);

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
    if (rowContext?.contextType) {
      return rowContext.contextType;
    }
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
  }, [rowContext, selectedAgent, currentPath, resolveContextFromPath]);

  const contextSuggestions = useMemo(() => {
    const normalized = currentChatContext || 'general';
    return SUGGESTION_CATALOG.filter((suggestion) => {
      if (!suggestion.contexts || suggestion.contexts.length === 0) {
        return true;
      }
      return suggestion.contexts.includes(normalized);
    });
  }, [currentChatContext]);

  const effectiveSuggestions = overrideSuggestions ?? contextSuggestions;

  const matchSuggestions = useCallback(
    (query: string) => {
      const normalized = query.trim().toLowerCase();
      if (!normalized) {
        return effectiveSuggestions;
      }
      return effectiveSuggestions.filter((suggestion) => {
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
    [effectiveSuggestions],
  );

  // Load conversations/messages from localStorage on mount
  useEffect(() => {
    if (!enableChat) {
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
      setMessages([]);
      return;
    }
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
  }, [enableChat, persistConversations, persistActiveConversation, contextSessionUrl]);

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
        contextType: rowContext?.contextType ?? existing.contextType,
        contextId: rowContext?.contextId ?? existing.contextId,
        contextLabel: rowContext?.title ?? existing.contextLabel,
        contextSubtitle: rowContext?.subtitle ?? existing.contextSubtitle,
        contextMetadata: rowContext?.metadata ?? existing.contextMetadata,
      };

      if ((!existing.title || existing.title === 'New chat') && firstUserMessage) {
        updated.title = firstUserMessage.length > 48 ? `${firstUserMessage.slice(0, 48)}…` : firstUserMessage;
      }

      const next = { ...prev, [activeConversationId]: updated };
      persistConversations(next);
      return next;
    });
  }, [messages, sessionId, activeConversationId, persistConversations, rowContext]);

  const startConversation = useCallback((title?: string, context?: ConversationContextMeta | null) => {
    const newId = generateConversationId();
    const now = new Date().toISOString();
    const displayTitle = title?.trim() ? title.trim() : 'New chat';

    const conversation: StoredConversation = {
      id: newId,
      title: displayTitle,
      createdAt: now,
      updatedAt: now,
      messages: [],
      contextType: context?.contextType,
      contextId: context?.contextId,
      contextLabel: context?.title,
      contextSubtitle: context?.subtitle,
      contextMetadata: context?.metadata,
    };

    setConversations(prev => {
      const next = { ...prev, [newId]: conversation };
      persistConversations(next);
      return next;
    });
    setActiveConversationId(newId);
    persistActiveConversation(newId);
    setMessages([]);
    // Clear sessionId to force backend to create a new conversation on next send
    setSessionId(undefined);
    setError(null);
    // Only set rowContext if explicitly provided (for row-level chats)
    // For page-level "New Chat", context will be null, clearing rowContext
    setRowContext(context ?? null);
    if (onNewChat) {
      onNewChat();
    }
  }, [persistConversations, persistActiveConversation, onNewChat, setRowContext]);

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
    if (target.contextType && target.contextId) {
      setRowContext({
        contextType: target.contextType,
        contextId: target.contextId,
        title: target.contextLabel ?? target.title,
        subtitle: target.contextSubtitle,
        metadata: target.contextMetadata,
      });
    } else {
      setRowContext(null);
    }
  }, [conversations, persistActiveConversation]);

  // Refresh sessions from backend
  const refreshSessions = useCallback(async () => {
    if (!onFetchSessions) return;

    setIsLoadingSessions(true);
    try {
      const response = await onFetchSessions();
      if (response?.sessions) {
        // Convert backend sessions to StoredConversation format
        const backendConversations: Record<string, StoredConversation> = {};
        response.sessions.forEach((session) => {
          const messages: Message[] = (session.messages || []).map((msg, idx) => ({
            id: `${session.id}-${idx}`,
            text: msg.content,
            sender: msg.role === 'user' ? 'user' : 'bot',
            timestamp: msg.created_at || session.created_at || new Date().toISOString(),
          }));

          backendConversations[session.id] = {
            id: session.id,
            title: session.title || 'Untitled',
            createdAt: session.created_at || new Date().toISOString(),
            updatedAt: session.updated_at || new Date().toISOString(),
            sessionId: session.id,
            messages,
            lastMessage: messages[messages.length - 1]?.text,
            contextMetadata: session.context_metadata,
          };
        });

        // Merge with local conversations (prefer backend data)
        setConversations((prev) => {
          const merged = { ...prev, ...backendConversations };
          persistConversations(merged);
          return merged;
        });
      }
    } catch (err) {
      console.error('Failed to fetch sessions from backend:', err);
    } finally {
      setIsLoadingSessions(false);
    }
  }, [onFetchSessions, persistConversations]);

  // Clear current conversation
  const clearCurrentConversation = useCallback(async () => {
    if (!activeConversationId) return;

    const currentSessionId = conversations[activeConversationId]?.sessionId;

    // Delete from backend if callback provided and we have a session ID
    if (onDeleteSession && currentSessionId) {
      try {
        await onDeleteSession(currentSessionId);
      } catch (err) {
        console.error('Failed to delete session from backend:', err);
      }
    }

    // Remove from local state
    setConversations((prev) => {
      const next = { ...prev };
      delete next[activeConversationId];
      persistConversations(next);
      return next;
    });

    // Clear current messages and start a new conversation
    setMessages([]);
    setSessionId(undefined);
    setActiveConversationId(null);
    startConversation();
  }, [activeConversationId, conversations, onDeleteSession, persistConversations, startConversation]);

  // Clear all conversations
  const clearAllConversations = useCallback(async () => {
    // Delete from backend if callback provided
    if (onClearAllSessions) {
      try {
        await onClearAllSessions();
      } catch (err) {
        console.error('Failed to clear all sessions from backend:', err);
      }
    }

    // Clear local storage and state
    setConversations({});
    persistConversations({});
    setMessages([]);
    setSessionId(undefined);
    setActiveConversationId(null);
    if (enableChat) {
      localStorage.removeItem(ACTIVE_CONVERSATION_STORAGE_KEY);
    }

    // Start fresh
    startConversation();
  }, [enableChat, onClearAllSessions, persistConversations, startConversation]);

  // Delete a specific conversation by ID
  const deleteConversation = useCallback(async (conversationId: string) => {
    const conversation = conversations[conversationId];
    if (!conversation) return;

    const sessionIdToDelete = conversation.sessionId;

    // Delete from backend if callback provided and we have a session ID
    if (onDeleteSession && sessionIdToDelete) {
      try {
        await onDeleteSession(sessionIdToDelete);
      } catch (err) {
        console.error('Failed to delete session from backend:', err);
      }
    }

    // Remove from local state
    setConversations((prev) => {
      const next = { ...prev };
      delete next[conversationId];
      persistConversations(next);
      return next;
    });

    // If this was the active conversation, start a new one
    if (activeConversationId === conversationId) {
      setMessages([]);
      setSessionId(undefined);
      setActiveConversationId(null);
      startConversation();
    }
  }, [activeConversationId, conversations, onDeleteSession, persistConversations, startConversation]);

  // Fetch sessions from backend on mount
  useEffect(() => {
    if (onFetchSessions) {
      refreshSessions();
    }
  }, [onFetchSessions, refreshSessions]);

  const openContextSession = useCallback(async (contextPayload: RowChatContext) => {
    if (!enableChat) {
      return;
    }
    try {
      let payload: {
        session: {
          id: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
          context_metadata?: Record<string, unknown>;
        };
        suggestions?: string[];
        context?: Record<string, unknown>;
      };

      if (handleOpenContextSession) {
        // Use provided authenticated handler
        payload = await handleOpenContextSession({
          context_type: contextPayload.contextType,
          context_id: contextPayload.contextId,
          title: contextPayload.title,
          metadata: contextPayload.metadata,
        });
      } else {
        // Fallback to direct fetch (may fail without auth)
        const response = await fetch(contextSessionUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            context_type: contextPayload.contextType,
            context_id: contextPayload.contextId,
            title: contextPayload.title,
            metadata: contextPayload.metadata,
          }),
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error(`Failed to open context session: ${response.status}`);
        }

        payload = await response.json();
      }

      const sessionData = payload?.session;

      if (sessionData?.id) {
        const sessionIdentifier = sessionData.id as string;
        setSessionId(sessionIdentifier);
        setActiveConversationId(sessionIdentifier);
        persistActiveConversation(sessionIdentifier);
        setConversations(prev => {
          const existing = prev[sessionIdentifier];
          const stored: StoredConversation = {
            id: sessionIdentifier,
            title: sessionData.title || contextPayload.title || `${contextPayload.contextType} chat`,
            createdAt: sessionData.created_at ?? new Date().toISOString(),
            updatedAt: sessionData.updated_at ?? new Date().toISOString(),
            lastMessage: existing?.lastMessage || (typeof sessionData.context_metadata?.last_message === 'string' ? sessionData.context_metadata.last_message : undefined),
            sessionId: sessionIdentifier,
            messages: existing?.messages ?? [],
            contextType: contextPayload.contextType,
            contextId: contextPayload.contextId,
            contextLabel: sessionData.title || contextPayload.title,
            contextSubtitle: contextPayload.subtitle,
            contextMetadata: { ...(contextPayload.metadata ?? {}), ...(sessionData.context_metadata ?? {}) },
          };
          const next = { ...prev, [sessionIdentifier]: stored };
          persistConversations(next);
          return next;
        });
      }

      const suggestionList = Array.isArray(payload?.suggestions) ? payload.suggestions : [];
      if (suggestionList.length) {
        setOverrideSuggestions(suggestionList.map((prompt: string, index: number) => ({
          id: `${contextPayload.contextType}-${contextPayload.contextId}-${index}`,
          title: prompt,
          prompt,
          contexts: [contextPayload.contextType],
        })));
      } else {
        setOverrideSuggestions(null);
      }

      setRowContext(contextPayload);
      setShowChat(true);
      setIsOpen(true);
    } catch (error) {
      console.error('Failed to open context session', error);
      throw error;
    }
  }, [enableChat, persistConversations, persistActiveConversation, handleOpenContextSession, contextSessionUrl]);

  const clearContextSession = useCallback(() => {
    setRowContext(null);
    setOverrideSuggestions(null);
  }, []);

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
      .map(({ id, title, updatedAt, lastMessage, contextType, contextId, contextLabel }) => ({
        id,
        title,
        updatedAt,
        lastMessage,
        contextType,
        contextId,
        contextLabel,
      }));
  }, [conversations]);


  /**
   * Send message with streaming response
   */
  const sendMessageWithStreaming = useCallback(async (
    messageText: string,
    streamingApiUrl: string,
    rowContextPayload: any,
    token: string | null
  ) => {
    const page_path = window.location.pathname;
    const page_type = _derivePageType(page_path);

    let response: Response;

    if (handleStreamFetch) {
      // Use provided stream fetch handler
      response = await handleStreamFetch({
        message: messageText,
        session_id: sessionId,
        context: {
          current_page: page_path,
          current_module: selectedAgent?.mode || undefined,
          page_path: page_path,
          page_type: page_type,
          row_context: rowContextPayload,
        }
      });
    } else {
      // Fallback to direct fetch for streaming
      response = await fetch(streamingApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({
          message: messageText,
          session_id: sessionId,
          context: {
            current_page: page_path,
            current_module: selectedAgent?.mode || undefined,
            page_path: page_path,
            page_type: page_type,
            row_context: rowContextPayload,
          }
        }),
      });
    }

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication required. Please log in again.');
      } else if (response.status === 500) {
        throw new Error('Server error. Please try again later.');
      } else {
        throw new Error(`Request failed with status: ${response.status}`);
      }
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body is not readable');
    }

    const decoder = new TextDecoder();
    let fullText = '';
    let dynamicComponents: BaseComponentSchema[] = [];
    let suggestions: string[] = [];
    let receivedSessionId: string | undefined;
    let messageId: string | undefined;

    // Create placeholder bot message for streaming
    const botMessageId = `bot-${Date.now()}-${++messageCounter}`;
    setStreamingMessageId(botMessageId);
    setIsStreaming(true);
    setStreamingText('');

    // Add placeholder message that will be updated
    const placeholderMessage: Message = {
      id: botMessageId,
      text: '',
      sender: 'bot',
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, placeholderMessage]);

    try {
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine) continue;

          const chunk = parseSSELine(trimmedLine);
          if (!chunk) continue;

          switch (chunk.type) {
            case 'content':
              if (chunk.chunk) {
                fullText += chunk.chunk;
                setStreamingText(fullText);
                // Update the message in place
                setMessages(prev => prev.map(msg =>
                  msg.id === botMessageId
                    ? { ...msg, text: fullText }
                    : msg
                ));
              }
              break;

            case 'tool_start':
              console.log('Tool starting:', chunk.tool_name);
              break;

            case 'tool_result':
              if (chunk.dynamic_components) {
                dynamicComponents = [...dynamicComponents, ...chunk.dynamic_components];
                // Update message with dynamic components
                setMessages(prev => prev.map(msg =>
                  msg.id === botMessageId
                    ? { ...msg, dynamicSchemas: dynamicComponents, dynamicStatus: 'rendered' }
                    : msg
                ));
              }
              break;

            case 'suggestions':
              if (chunk.suggestions) {
                suggestions = chunk.suggestions;
              }
              break;

            case 'error':
              throw new Error(chunk.error || 'Unknown streaming error');

            case 'done':
              receivedSessionId = chunk.session_id;
              messageId = chunk.message_id;
              break;
          }
        }
      }

      // Process any remaining buffer
      if (buffer.trim()) {
        const chunk = parseSSELine(buffer.trim());
        if (chunk?.type === 'content' && chunk.chunk) {
          fullText += chunk.chunk;
        }
      }

      // Finalize the message with all accumulated data
      setMessages(prev => prev.map(msg =>
        msg.id === botMessageId
          ? {
              ...msg,
              text: fullText,
              dynamicSchemas: dynamicComponents.length > 0 ? dynamicComponents : undefined,
              dynamicStatus: dynamicComponents.length > 0 ? 'rendered' : undefined,
            }
          : msg
      ));

      if (receivedSessionId) {
        setSessionId(receivedSessionId);
      }

    } finally {
      setIsStreaming(false);
      setStreamingText('');
      setStreamingMessageId(null);
    }
  }, [sessionId, selectedAgent, handleStreamFetch]);

  const sendMessage = useCallback(async (messageText: string) => {
    if (!enableChat) {
      return;
    }
    console.log('sendMessage called with text:', messageText);
    console.log('handleFetch available in sendMessage:', !!handleFetch, 'streaming enabled:', enableStreaming);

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

    const rowContextPayload = rowContext
      ? {
          context_type: rowContext.contextType,
          context_id: rowContext.contextId,
          title: rowContext.title,
          subtitle: rowContext.subtitle,
          metadata: rowContext.metadata,
        }
      : undefined;

    // Use streaming if enabled and we have a streaming handler or can construct the URL
    const streamingApiUrl = apiUrl.replace('/message', '/message/stream');
    const canUseStreaming = enableStreaming && (handleStreamFetch || streamingApiUrl.includes('/stream'));

    if (canUseStreaming) {
      try {
        const token = localStorage.getItem('token');
        await sendMessageWithStreaming(messageText, streamingApiUrl, rowContextPayload, token);
        return;
      } catch (err) {
        console.warn('Streaming failed, falling back to non-streaming:', err);
        // Fall through to non-streaming mode
      } finally {
        setIsLoading(false);
      }
    }

    try {
      let data: ChatResponse;

      if (handleFetch) {
        console.log('ChatProvider: Using custom handleFetch');
        console.log('About to call handleFetch with message:', messageText);
        console.log('handleFetch function:', handleFetch.toString().substring(0, 100));
        // Use the provided fetch handler
        // Derive page_path and page_type from current location
        const page_path = window.location.pathname;
        const page_type = _derivePageType(page_path);

        try {
          data = await handleFetch({
            message: messageText,
            session_id: sessionId,
            context: {
              current_page: page_path,
              current_module: selectedAgent?.mode || undefined,
              page_path: page_path,
              page_type: page_type,
              row_context: rowContextPayload,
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
        
        // Derive page_path and page_type from current location
        const page_path = window.location.pathname;
        const page_type = _derivePageType(page_path);

        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : '',
          },
          body: JSON.stringify({
            message: messageText,
            session_id: sessionId,
            context: {
              current_page: page_path,
              current_module: selectedAgent?.mode || undefined,
              page_path: page_path,
              page_type: page_type,
              row_context: rowContextPayload,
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

      // Extract applied_filters from response for filter chips display
      const appliedFilters = data.response.applied_filters || undefined;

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
        appliedFilters, // Pass through for FilterChips component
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
  }, [apiUrl, sessionId, selectedAgent, handleFetch, rowContext, enableChat, enableStreaming, handleStreamFetch]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setSessionId(undefined);
    setError(null);
  }, []);

  const resetSession = useCallback(() => {
    startConversation();
  }, [startConversation]);

  const appendMessage = useCallback(async (messageValue: string | React.ReactNode, role: 'user' | 'bot' = 'bot') => {
    if (!enableChat) {
      return;
    }
    const message: Message = {
      id: `${role}-${Date.now()}-${++messageCounter}`,
      text: typeof messageValue === 'string' ? messageValue : '',
      component: typeof messageValue !== 'string' ? messageValue : undefined,
      sender: role,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, message]);
    setShowChat(true);


  }, [enableChat]);


  const value = {
    agents,
    DEFAULT_AGENT,
    selectedAgent,
    selectedModel,
    showChat,
    messages,
    isLoading,
    isStreaming,
    streamingText,
    error,
    sessionId,
    isOpen,
    isFloating,
    conversations: conversationSummaries,
    activeConversationId,
    chatSuggestions: contextSuggestions,
    chatContext: currentChatContext,
    conversationMeta: rowContext,
    rowContext,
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
    setConversationMeta: setRowContext,
    openContextSession,
    clearContextSession,
    // Clear functions
    clearCurrentConversation,
    clearAllConversations,
    deleteConversation,
    isLoadingSessions,
    refreshSessions,
  };

  return value;
}

interface ChatProviderProps {
  children: React.ReactNode;
  /** When false, chat is fully disabled (no API, no localStorage, no context sessions). */
  enableChat?: boolean;
  enableStreaming?: boolean; // Enable streaming mode (default: true)
  handleFetch?: (params: {
    message: string;
    session_id?: string;
    context?: any;
  }) => Promise<ChatResponse>;
  handleStreamFetch?: (params: {
    message: string;
    session_id?: string;
    context?: any;
  }) => Promise<Response>; // Returns raw Response for SSE streaming
  handleOpenContextSession?: (params: {
    context_type: string;
    context_id: string;
    title?: string;
    metadata?: Record<string, unknown>;
  }) => Promise<{
    session: {
      id: string;
      title?: string;
      created_at?: string;
      updated_at?: string;
      context_metadata?: Record<string, unknown>;
    };
    suggestions?: string[];
    context?: Record<string, unknown>;
  }>;
  onNewChat?: () => void; // Callback when user starts a new chat session
  // Backend session operations
  onFetchSessions?: () => Promise<{ sessions: BackendSession[]; total: number }>;
  onDeleteSession?: (sessionId: string) => Promise<void>;
  onClearAllSessions?: () => Promise<void>;
}

export function ChatProvider({
  children,
  enableChat = true,
  enableStreaming = true,
  handleFetch,
  handleStreamFetch,
  handleOpenContextSession,
  onNewChat,
  onFetchSessions,
  onDeleteSession,
  onClearAllSessions,
}: ChatProviderProps) {
  const chatState = useHandleAIChat({
    enableChat,
    enableStreaming,
    handleFetch,
    handleStreamFetch,
    handleOpenContextSession,
    onNewChat,
    onFetchSessions,
    onDeleteSession,
    onClearAllSessions,
  });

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


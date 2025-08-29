'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { ChatAgent, Message, ChatResponse } from './chat.types';
import { BookOpen, ChartArea, Sparkle } from 'lucide-react';
import { BudgetSummary } from '../BudgetSummary';

interface UseAIChatOptions {
  apiUrl?: string;
  sessionId?: string;
  handleFetch?: (params: {
    message: string;
    agent_type: string;
    session_id?: string;
    context?: any;
  }) => Promise<ChatResponse>;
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
      icon: <BookOpen className="w-6 h-6" />,
      mockResponse: "I can help you learn about virtually any topic! Whether you need simple explanations, deep dives into complex subjects, or help with research, just ask me what you'd like to know."
    },
    {
      title: "Financing & Capex",
      description: "Explain financing and capex",
      icon: <ChartArea className="w-6 h-6" />,
      mockResponse: "I can help you learn about virtually any topic! Whether you need simple explanations, deep dives into complex subjects, or help with research, just ask me what you'd like to know."
    }
  ]
}

let messageCounter = 0;

function useHandleAIChat(options: UseAIChatOptions = {}) {
  const { apiUrl = 'http://localhost:8000/api/v1/chat/message', sessionId: initialSessionId, handleFetch } = options;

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


  const sendMessage = useCallback(async (messageText: string) => {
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

    try {
      // Mock department summary response for demo
      if (messageText.toLowerCase().includes('department') && messageText.toLowerCase().includes('summary')) {
        const mockResponse: ChatResponse = {
          success: true,
          response: {
            id: `bot-${Date.now()}-${++messageCounter}`,
            text: `Here's a comprehensive department-wise budget allocation summary for our workspace:

### Total Workspace Overview
- **Total Budget:** $100,301.25
- **Total Spent:** $0.00
- **Total Remaining:** $100,301.25
- **Total Projects:** 6
- **Total Departments:** 5

### Key Insights
- **Unutilized Budgets:** As of now, there has been no expenditure across all departments
- **Department Prioritization:** The S & V department has been allocated the highest budget (47.1%)
- **Project Distribution:** Balanced approach with S & V handling 2 projects while others manage 1 each

The interactive visualization below provides detailed breakdowns for each department.`,
            data: {
              type: 'budget_summary',
              payload: {
                totalBudget: 100301.25,
                totalSpent: 0,
                totalRemaining: 100301.25,
                totalProjects: 6,
                totalDepartments: 5,
                departments: [
                  {
                    name: 'CEO Office',
                    budget: 5000,
                    spent: 0,
                    remaining: 5000,
                    projects: 1
                  },
                  {
                    name: 'FMS',
                    budget: 25000,
                    spent: 0,
                    remaining: 25000,
                    projects: 1
                  },
                  {
                    name: 'IT',
                    budget: 6061.25,
                    spent: 0,
                    remaining: 6061.25,
                    projects: 1
                  },
                  {
                    name: 'Non-Aero',
                    budget: 17000,
                    spent: 0,
                    remaining: 17000,
                    projects: 1
                  },
                  {
                    name: 'S & V',
                    budget: 47240,
                    spent: 0,
                    remaining: 47240,
                    projects: 2
                  }
                ]
              }
            },
            timestamp: new Date().toISOString()
          },
          session_id: sessionId || 'mock-session'
        };

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Handle structured data and create appropriate components
        let component: React.ReactNode = undefined;
        if (mockResponse.response.data) {
          switch (mockResponse.response.data.type) {
            case 'budget_summary':
              component = <BudgetSummary {...mockResponse.response.data.payload} />;
              break;
            default:
              console.warn('Unknown data type:', mockResponse.response.data.type);
          }
        }

        const botMessage: Message = {
          id: mockResponse.response.id,
          text: mockResponse.response.text,
          component,
          sender: 'bot',
          timestamp: mockResponse.response.timestamp
        };

        setMessages(prev => [...prev, botMessage]);
        setSessionId(mockResponse.session_id);
        setIsLoading(false);
        return;
      }

      let data: ChatResponse;

      if (handleFetch) {
        // Use the provided fetch handler
        data = await handleFetch({
          message: messageText,
          agent_type: selectedAgent?.mode || 'general',
          session_id: sessionId,
          context: {
            current_page: window.location.pathname
          }
        });
      } else {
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

      if (!data.success) {
        throw new Error('API returned unsuccessful response');
      }

      // Handle structured data and create appropriate components
      let component: React.ReactNode = undefined;
      if (data.response.data) {
        switch (data.response.data.type) {
          case 'budget_summary':
            component = <BudgetSummary {...data.response.data.payload} />;
            break;
          // Add more component types here as needed
          default:
            console.warn('Unknown data type:', data.response.data.type);
        }
      }

      const botMessage: Message = {
        id: data.response.id,
        text: data.response.text,
        component,
        sender: 'bot',
        timestamp: data.response.timestamp
      };

      setMessages(prev => [...prev, botMessage]);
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
    clearMessages();
    setSessionId(undefined);
  }, [clearMessages]);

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
}

export function ChatProvider({ children, handleFetch }: ChatProviderProps) {
  const chatState = useHandleAIChat({ handleFetch });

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


'use client';

import { PanelLeft, PanelRight } from 'lucide-react';
import React, { createContext, JSX, useContext, useEffect, useState } from 'react';
import { Button } from '../../../shared/ui';
import type { Message, ConversationSummary, ChatSuggestion } from '../../../ai/ai-chat/chat.types';
import { ChatContextType, ChatProvider, useChat } from '../../../ai/ai-chat/ChatProvider';
import type { RowChatContext } from './chat-context.types';
import { IQPanelAction, IQPanelSidebarTab, IQPanelViewType } from './iq-panel.types';

interface DynamicRendererStatus {
  isReady: boolean;
  isInitializing: boolean;
  error: Error | null;
}

type DynamicRendererFn = (schema: unknown | unknown[], options?: { onCallback?: (type: string, message: string) => void }) => React.ReactNode;


interface IQPanelContext extends Pick<ChatContextType, 'appendMessage' | 'sendMessage' | 'isLoading' | 'selectedAgent'> {
  // State
  inputPlaceholder?: string;
  chatMessages: Message[];
  activeViewId?: string;
  views: IQPanelViewType[];
  viewProps: Record<string, any>;
  activeView?: IQPanelViewType;
  activeSidebarTab?: IQPanelSidebarTab;
  sidebarTabs: IQPanelSidebarTab[];
  isSidebarOpen: boolean;
  shouldShowSidebarHeader: boolean;
  isShowingChat: boolean;
  showChatEnabled: boolean;
  quickActions: IQPanelAction[];
  bottomComponent?: React.ReactNode;
  renderDynamicSchema?: DynamicRendererFn;
  dynamicRegistryStatus?: DynamicRendererStatus;
  chatConversations: ConversationSummary[];
  chatSuggestions: ChatSuggestion[];
  chatContext: string;
  activeConversationId?: string | null;
  pendingQuote?: string | null;
  rowContext?: RowChatContext | null;

  // View History
  canGoBack: boolean;
  canGoForward: boolean;

  // Actions
  setInputPlaceholder: React.Dispatch<React.SetStateAction<string | undefined>>;
  setIsShowingChat: React.Dispatch<React.SetStateAction<boolean>>;
  setShowChatEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  setBottomComponent: React.Dispatch<React.SetStateAction<React.ReactNode | undefined>>;
  updateActiveView: (viewId: string, props?: Record<string, any>) => void;
  goBackView: () => boolean;
  goForwardView: () => boolean;
  setActiveSidebarTab: React.Dispatch<React.SetStateAction<IQPanelSidebarTab | undefined>>;
  setActiveSidebarTabById: (id: string) => void;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setShouldShowSidebarHeader: React.Dispatch<React.SetStateAction<boolean>>;
  setViews: React.Dispatch<React.SetStateAction<IQPanelViewType[]>>;
  handleActionExecution: (action: IQPanelAction, wasTriggeredByActionClick?: boolean) => void;
  setQuickActions: React.Dispatch<React.SetStateAction<IQPanelAction[]>>;
  setSidebarTabs: React.Dispatch<React.SetStateAction<IQPanelSidebarTab[]>>;
  getMatchedQuickActionFromInput: (input?: string) => IQPanelAction | undefined;
  matchSuggestions: (input?: string) => ChatSuggestion[];
  startChatConversation: (title?: string) => void;
  loadChatConversation: (conversationId: string) => void;
  quoteMessage: (text: string) => void;
  clearQuotedMessage: () => void;
  openChatContext?: (context: RowChatContext) => Promise<void>;

  // Left Sidebar
  leftSidebarTabs: IQPanelSidebarTab[];
  activeLeftSidebarTab?: IQPanelSidebarTab;
  isLeftSidebarOpen: boolean;
  shouldShowLeftSidebarHeader: boolean;
  leftSidebarStateBeforeChat: boolean;
  setLeftSidebarTabs: React.Dispatch<React.SetStateAction<IQPanelSidebarTab[]>>;
  setActiveLeftSidebarTab: React.Dispatch<React.SetStateAction<IQPanelSidebarTab | undefined>>;
  setActiveLeftSidebarTabById: (id: string) => void;
  setIsLeftSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setShouldShowLeftSidebarHeader: React.Dispatch<React.SetStateAction<boolean>>;
  setLeftSidebarStateBeforeChat: React.Dispatch<React.SetStateAction<boolean>>;

  SidebarButton: ({ position }: { position?: 'left' | 'right' }) => JSX.Element | null;
  LeftSidebarButton: () => JSX.Element | null;
}

const IQPanelContext = createContext<IQPanelContext | undefined>(undefined);

interface IQPanelProviderProps {
  children: React.ReactNode;
  handleFetch?: (params: {
    message: string;
    agent_type: string;
    session_id?: string;
    context?: any;
  }) => Promise<any>;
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
  onNavigate?: (href: string) => void;
  onNewChat?: () => void; // Callback when user starts a new chat session
  renderDynamicSchema?: DynamicRendererFn;
  dynamicRegistryStatus?: DynamicRendererStatus;
}

interface ViewHistoryEntry {
  viewId: string;
  props?: Record<string, any>;
}

const MAX_HISTORY_SIZE = 50;

function IQPanelProviderInner({
  children,
  onNavigate,
  renderDynamicSchema,
  dynamicRegistryStatus,
}: IQPanelProviderProps) {
  const [views, setViews] = useState<IQPanelViewType[]>([]);
  const [activeViewId, setActiveViewId] = useState<string | undefined>(undefined);
  const [viewProps, setViewProps] = useState<Record<string, any>>({});
  const [inputPlaceholder, setInputPlaceholder] = useState<string | undefined>(undefined);

  // View history state
  const [viewHistory, setViewHistory] = useState<ViewHistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  const [quickActions, setQuickActions] = useState<IQPanelAction[]>([]);
  const [sidebarTabs, setSidebarTabs] = useState<IQPanelSidebarTab[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [activeSidebarTab, setActiveSidebarTab] = useState<IQPanelSidebarTab | undefined>(undefined);
  const [shouldShowSidebarHeader, setShouldShowSidebarHeader] = useState<boolean>(true);
  const [sidebarStateBeforeChat, setSidebarStateBeforeChat] = useState<boolean>(true);

  const [leftSidebarTabs, setLeftSidebarTabs] = useState<IQPanelSidebarTab[]>([]);
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState<boolean>(false);
  const [activeLeftSidebarTab, setActiveLeftSidebarTab] = useState<IQPanelSidebarTab | undefined>(undefined);
  const [shouldShowLeftSidebarHeader, setShouldShowLeftSidebarHeader] = useState<boolean>(true);
  const [leftSidebarStateBeforeChat, setLeftSidebarStateBeforeChat] = useState<boolean>(true);

  const [isShowingChat, setIsShowingChat] = useState<boolean>(false);
  const [showChatEnabled, setShowChatEnabled] = useState<boolean>(true);
  const [bottomComponent, setBottomComponent] = useState<React.ReactNode | undefined>(undefined);
  const [pendingQuote, setPendingQuote] = useState<string | null>(null);

  const {
    messages: chatMessages,
    appendMessage,
    sendMessage,
    isLoading,
    selectedAgent,
    conversations: chatConversations,
    chatSuggestions,
    chatContext,
    activeConversationId: activeChatId,
    startConversation,
    loadConversation,
    matchSuggestions: matchChatSuggestions,
    rowContext: activeRowContext,
    openContextSession,
    clearContextSession,
  } = useChat();

  const activeView = views.find(view => view.id === activeViewId);


  const setActiveSidebarTabById = (id: string) => {
    const tab = sidebarTabs.find(tab => tab.id === id);
    if (tab) {
      setActiveSidebarTab(tab);
      setIsSidebarOpen(true);
    }
  };

  const setActiveLeftSidebarTabById = (id: string) => {
    const tab = leftSidebarTabs.find(tab => tab.id === id);
    if (tab) {
      setActiveLeftSidebarTab(tab);
      setIsLeftSidebarOpen(true);
    }
  };

  const quoteMessage = (text: string) => {
    if (!text) {
      return;
    }
    setPendingQuote(text);
    setIsShowingChat(true);
  };

  const clearQuotedMessage = () => {
    setPendingQuote(null);
  };

  const openChatContext = React.useCallback(
    async (context: RowChatContext) => {
      if (!context?.contextId || !context?.contextType) {
        return;
      }

      try {
        if (openContextSession) {
          await openContextSession({
            contextType: context.contextType,
            contextId: context.contextId,
            title: context.title,
            subtitle: context.subtitle,
            metadata: context.metadata,
          });
        } else {
          startConversation(context.title, context);
        }
      } catch (error) {
        console.error('Failed to open chat context', error);
      } finally {
        setIsShowingChat(true);
        setShowChatEnabled(true);
      }
    },
    [openContextSession, setIsShowingChat, setShowChatEnabled, startConversation],
  );

  const updateActiveView = (viewId: string, props?: Record<string, any>, addToHistory: boolean = true) => {
    // Don't add to history if we're already on this view with same props
    if (addToHistory && (viewId !== activeViewId || JSON.stringify(props) !== JSON.stringify(viewProps))) {
      // When navigating to a new view from the middle of history, truncate future history
      const newHistory = viewHistory.slice(0, historyIndex + 1);

      // Add the new entry
      newHistory.push({ viewId, props });

      // Keep history size under control
      if (newHistory.length > MAX_HISTORY_SIZE) {
        newHistory.shift();
      } else {
        setHistoryIndex(newHistory.length - 1);
      }

      setViewHistory(newHistory);
    }

    setActiveViewId(viewId);
    setViewProps(props || {});
  };

  const goBackView = (): boolean => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      const historyEntry = viewHistory[newIndex];

      setHistoryIndex(newIndex);
      updateActiveView(historyEntry.viewId, historyEntry.props, false);

      return true;
    }
    return false;
  };

  const goForwardView = (): boolean => {
    if (historyIndex < viewHistory.length - 1) {
      const newIndex = historyIndex + 1;
      const historyEntry = viewHistory[newIndex];

      setHistoryIndex(newIndex);
      updateActiveView(historyEntry.viewId, historyEntry.props, false);

      return true;
    }
    return false;
  };

  // Computed values for history navigation availability
  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < viewHistory.length - 1;

  // Checks if the message matches the quick action
  const getMatchedQuickActionFromInput = (input?: string): IQPanelAction | undefined => {
    if (!input) {
      return undefined;
    }

    const matchedAction = quickActions?.find((action) => {
      return checkActionMatchInput(action, input);
    });

    return matchedAction;
  };

  const checkActionMatchInput = (action: IQPanelAction, userInput?: string): boolean => {
    // Check localTriggers if defined

    if (!userInput) {
      return false;
    }


    // First run a simple string comparison to check if the input matches the action's userPrompt or label
    const userPrompt = action.userPrompt?.toLowerCase();
    const label = action.label?.toLowerCase();
    const formattedInput = userInput?.toLowerCase()?.trim();

    if (userPrompt?.includes(formattedInput) || label?.includes(formattedInput)) {
      return true;
    }

    // If no localTriggers were defined at this point, we know it's not a match
    if (!action.localTriggers) {
      return false;
    }

    // Validate localTriggers to see if any match
    const matchedTrigger = action.localTriggers.some(trigger => {
      if (trigger.equals !== undefined) {
        return userInput === trigger.equals;
      }
      if (trigger.includes !== undefined) {
        return userInput.includes(trigger.includes);
      }
      if (trigger.validateCondition) {
        return trigger.validateCondition(userInput);
      }



      return false;
    });

    return matchedTrigger;
  };

  const handleActionExecution = async (action: IQPanelAction, wasTriggeredByActionClick = true) => {

    // Handle built-in action types
    if (action.onClick) {
      action.onClick();
      return;
    }

    if (action.href) {
      if (!onNavigate) {
        throw new Error('onNavigate is required when using href');
      }
      onNavigate(action.href);
      return;
    }

    if (action.viewHref) {
      setIsShowingChat(false);
      updateActiveView(action.viewHref);
      return;
    }

    // Mock responses disabled - all actions now go through real API
    // if (action.mockResponse) {
    //   setIsShowingChat(true);
    //   if (wasTriggeredByActionClick) {
    //     appendMessage(action.userPrompt || action.label, 'user');
    //   }
    //   await new Promise(resolve => setTimeout(resolve, 500));
    //   appendMessage(action.mockResponse, 'bot');
    //   if (!action.componentToAttach) {
    //     return;
    //   }
    // }

    // If there is a component to attach, we append it to the chat
    if (action.componentToAttach) {
      setIsShowingChat(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      appendMessage((<action.componentToAttach />), 'bot');
      return;
    }

    setIsShowingChat(true);
    sendMessage(action.userPrompt || action.label);
  };

  // Set the first view as active when the views are loaded
  useEffect(() => {
    if (activeViewId === undefined && views.length > 0) {
      // Initialize with the first view
      const firstViewId = views[0].id;
      setActiveViewId(firstViewId);
      setViewProps({});

      // Initialize history with the first view
      setViewHistory([{ viewId: firstViewId, props: {} }]);
      setHistoryIndex(0);
    }
  }, [views]);

  // Handle sidebar visibility when entering/leaving chat mode
  useEffect(() => {

    if (isShowingChat) {
      // Entering chat mode - save current sidebar states and hide both sidebars
      setSidebarStateBeforeChat(isSidebarOpen);
      setLeftSidebarStateBeforeChat(isLeftSidebarOpen);
      setIsSidebarOpen(false);
      setIsLeftSidebarOpen(false);
    } else {
      // Leaving chat mode - restore previous sidebar states
      setIsSidebarOpen(sidebarStateBeforeChat);
      setIsLeftSidebarOpen(leftSidebarStateBeforeChat);
    }
  }, [isShowingChat]);

  // Update the saved state when user manually toggles sidebars while not in chat
  useEffect(() => {
    if (!isShowingChat) {
      setSidebarStateBeforeChat(isSidebarOpen);
    }
  }, [isSidebarOpen, isShowingChat]);

  useEffect(() => {
    if (!isShowingChat) {
      setLeftSidebarStateBeforeChat(isLeftSidebarOpen);
    }
  }, [isLeftSidebarOpen, isShowingChat]);

  // Handle responsive sidebar behavior - always open on desktop, closed by default on mobile
  useEffect(() => {
    const handleResize = () => {
      const isDesktop = window.innerWidth >= 1024; // lg breakpoint
      if (isDesktop && !isShowingChat) {
        // On desktop, keep sidebar open unless in chat mode
        setIsSidebarOpen(true);
      } else if (!isDesktop && !isShowingChat) {
        // On mobile, keep sidebar closed by default unless user opens it
        // Don't force close if user has manually opened it
      }
    };

    // Set initial state
    handleResize();

    // Listen for resize events
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isShowingChat]);

  const SidebarButton = ({ position = 'right' }: { position?: 'left' | 'right' } = {}) => {
    const isOpen = position === 'left' ? isLeftSidebarOpen : isSidebarOpen;
    const setIsOpen = position === 'left' ? setIsLeftSidebarOpen : setIsSidebarOpen;

    // Show sidebar button when the corresponding sidebar is closed
    if (isOpen) {
      return null;
    }

    return (
      <Button
        size="icon"
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        className="text-xs"
        title={isShowingChat ? "Show sidebar" : "Open sidebar"}
      >
        {position === 'left' ? <PanelLeft className="h-4 w-4" /> : <PanelRight className="h-4 w-4" />}
      </Button>
    );
  };

  const LeftSidebarButton = () => SidebarButton({ position: 'left' });



  const value: IQPanelContext = {
    chatMessages,
    chatConversations,
    chatSuggestions,
    chatContext,
    activeConversationId: activeChatId,
    pendingQuote,
    rowContext: activeRowContext,
    isShowingChat,
    showChatEnabled,
    isLoading,
    selectedAgent,
    appendMessage,
    sendMessage,
    views,
    inputPlaceholder,
    quickActions,
    setQuickActions,
    sidebarTabs,
    setSidebarTabs,
    viewProps,
    activeView,
    activeViewId,
    setViews,
    setInputPlaceholder,
    updateActiveView,
    activeSidebarTab,
    isSidebarOpen,
    setIsShowingChat,
    setShowChatEnabled,
    setBottomComponent,
    bottomComponent,
    setActiveSidebarTab,
    setActiveSidebarTabById,
    shouldShowSidebarHeader,
    setIsSidebarOpen,
    setShouldShowSidebarHeader,
    handleActionExecution,
    getMatchedQuickActionFromInput,
    matchSuggestions: (query) => matchChatSuggestions(query ?? ''),
    SidebarButton,
    LeftSidebarButton,
    renderDynamicSchema,
    dynamicRegistryStatus,
    startChatConversation: startConversation,
    loadChatConversation: loadConversation,
    quoteMessage,
    clearQuotedMessage,
    openChatContext,

    // View History
    canGoBack,
    canGoForward,
    goBackView,
    goForwardView,

    // Left Sidebar
    leftSidebarTabs,
    setLeftSidebarTabs,
    activeLeftSidebarTab,
    isLeftSidebarOpen,
    setIsLeftSidebarOpen,
    setShouldShowLeftSidebarHeader,
    setLeftSidebarStateBeforeChat,
    setActiveLeftSidebarTab,
    setActiveLeftSidebarTabById,
    shouldShowLeftSidebarHeader,
    leftSidebarStateBeforeChat,


  };


  return (
    <IQPanelContext.Provider value={value}>
      {children}
    </IQPanelContext.Provider>
  );
}

export function IQPanelProvider({
  children,
  handleFetch,
  handleOpenContextSession,
  onNavigate,
  onNewChat,
  renderDynamicSchema,
  dynamicRegistryStatus,
}: IQPanelProviderProps) {
  console.log('IQPanelProvider initialized with handleFetch:', !!handleFetch);

  return (
    <ChatProvider handleFetch={handleFetch} handleOpenContextSession={handleOpenContextSession} onNewChat={onNewChat}>
      <IQPanelProviderInner
        onNavigate={onNavigate}
        renderDynamicSchema={renderDynamicSchema}
        dynamicRegistryStatus={dynamicRegistryStatus}
      >
        {children}
      </IQPanelProviderInner>
    </ChatProvider>
  );
}

export function useIqPanel() {
  const context = useContext(IQPanelContext);

  if (context === undefined) {
    throw new Error('useIqPanel must be used within a IQPanelProvider');
  }

  return context;
}


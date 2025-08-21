'use client';

import { ChartBar } from 'lucide-react';
import React, { createContext, JSX, useContext, useEffect, useState } from 'react';
import { Button } from '../../';
import { Message } from '../../ai-chat/chat.types';
import { ChatContextType, ChatProvider, useChat } from '../../ai-chat/ChatProvider';
import { IQPanelAction, IQPanelSidebarTab, IQPanelView } from './iq-panel.types';


interface IQPanelContext extends Pick<ChatContextType, 'appendMessage' | 'sendMessage'> {
  // State
  chatMessages: Message[];
  activeViewId?: string;
  views: IQPanelView[];
  viewProps: Record<string, any>;
  activeView?: IQPanelView;
  activeSidebarTab?: IQPanelSidebarTab;
  sidebarTabs: IQPanelSidebarTab[];
  isSidebarOpen: boolean;
  shouldShowSidebarHeader: boolean;
  isShowingChat: boolean;

  // Actions
  setIsShowingChat: React.Dispatch<React.SetStateAction<boolean>>;
  updateActiveView: (viewId: string, props?: Record<string, any>) => void;
  setActiveSidebarTab: React.Dispatch<React.SetStateAction<IQPanelSidebarTab | undefined>>;
  setActiveSidebarTabById: (id: string) => void;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setShouldShowSidebarHeader: React.Dispatch<React.SetStateAction<boolean>>;
  setViews: React.Dispatch<React.SetStateAction<IQPanelView[]>>;
  handleActionExecution: (action: IQPanelAction) => void;
  SidebarButton: () => JSX.Element | null;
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
  onNavigate?: (href: string) => void;
}

function IQPanelProviderInner({ children, onNavigate }: IQPanelProviderProps) {
  const [views, setViews] = useState<IQPanelView[]>([]);
  const [activeViewId, setActiveViewId] = useState<string | undefined>(undefined);
  const [viewProps, setViewProps] = useState<Record<string, any>>({});

  const [isShowingChat, setIsShowingChat] = useState<boolean>(false);
  const [activeSidebarTab, setActiveSidebarTab] = useState<IQPanelSidebarTab | undefined>(undefined);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [shouldShowSidebarHeader, setShouldShowSidebarHeader] = useState<boolean>(true);

  const { messages: chatMessages, appendMessage, sendMessage } = useChat();

  const activeView = views.find(view => view.id === activeViewId);

  const sidebarTabs = activeView?.sidebarTabs || [];

  const setActiveSidebarTabById = (id: string) => {
    const tab = sidebarTabs.find(tab => tab.id === id);
    if (tab) {
      setActiveSidebarTab(tab);
    }
  };

  const updateActiveView = (viewId: string, props?: Record<string, any>) => {
    setActiveViewId(viewId);
    setViewProps(props || {});
  };

  const handleActionExecution = async (action: IQPanelAction) => {

    // Handle built-in action types
    if (action.onClick) {
      action.onClick();
      return;
    }

    if (action.href) {
      if (!onNavigate) {
        throw new Error('onNavigate is required when using href');
      }
      console.log('action.href', action.href)
      onNavigate(action.href);
      return;
    }

    if (action.viewHref) {
      setIsShowingChat(false);
      updateActiveView(action.viewHref);
      return;
    }

    if (action.mockResponse) {
      setIsShowingChat(true);
      appendMessage(action.userPrompt || action.label, 'user');
      await new Promise(resolve => setTimeout(resolve, 1000));
      appendMessage(action.mockResponse, 'bot');
      return;
    }

    setIsShowingChat(true);
    sendMessage(action.userPrompt);
  };

  const SidebarButton = () => {
    if (isSidebarOpen) {
      return null
    }

    return (
      <Button
        size="icon"
        variant="outline"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="text-xs"
      >
        <ChartBar className="h-4 w-4 mr-1" />
      </Button>
    )
  }

  useEffect(() => {
    if (activeViewId === undefined && views.length > 0) {
      updateActiveView(views[0].id);
    }
  }, [views]);

  const value: IQPanelContext = {
    chatMessages,
    isShowingChat,
    appendMessage,
    sendMessage,
    views,
    viewProps,
    activeView,
    activeViewId,
    setViews,
    updateActiveView,
    activeSidebarTab,
    sidebarTabs,
    isSidebarOpen,
    setIsShowingChat,
    setActiveSidebarTab,
    setActiveSidebarTabById,
    shouldShowSidebarHeader,
    setIsSidebarOpen,
    setShouldShowSidebarHeader,
    handleActionExecution,
    SidebarButton
  };


  return (
    <IQPanelContext.Provider value={value}>
      {children}
    </IQPanelContext.Provider>
  );
}

export function IQPanelProvider({ children, handleFetch, onNavigate }: IQPanelProviderProps) {

  return (
    <ChatProvider handleFetch={handleFetch}>
      <IQPanelProviderInner onNavigate={onNavigate}>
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


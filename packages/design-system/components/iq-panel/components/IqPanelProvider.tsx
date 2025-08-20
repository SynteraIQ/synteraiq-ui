'use client';

import React, { createContext, JSX, useContext, useEffect, useMemo, useState } from 'react';
import { Message } from '../../ai-chat/chat.types';
import { IQPanelAction, IQPanelSidebarTab, IQPanelView } from './iq-panel.types';
import { ChatProvider, useChat } from '../../ai-chat/ChatProvider';
import { ChatContextType } from '../../ai-chat/ChatProvider';
import { Button } from '../../';
import { ChartBar } from 'lucide-react';


interface IQPanelContext extends Pick<ChatContextType, 'appendMessage' | 'sendMessage'> {
  // State
  chatMessages: Message[];
  activeViewId?: string;
  views: IQPanelView[];
  activeView?: IQPanelView;
  activeSidebarTab?: IQPanelSidebarTab;
  sidebarTabs: IQPanelSidebarTab[];
  isSidebarOpen: boolean;
  shouldShowSidebarHeader: boolean;
  isShowingChat: boolean;

  // Actions
  setIsShowingChat: React.Dispatch<React.SetStateAction<boolean>>;
  setActiveViewId: React.Dispatch<React.SetStateAction<string | undefined>>;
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

}

function IQPanelProviderInner({ children }: IQPanelProviderProps) {
  const [views, setViews] = useState<IQPanelView[]>([]);
  const [activeViewId, setActiveViewId] = useState<string | undefined>(undefined);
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

  const handleActionExecution = async (action: IQPanelAction) => {

    // Handle built-in action types
    if (action.onClick) {
      action.onClick();
      return;
    }

    if (action.viewHref) {
      setIsShowingChat(false);
      setActiveViewId(action.viewHref);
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
      setActiveViewId(views[0].id);
    }
  }, [views]);

  const value: IQPanelContext = {
    chatMessages,
    isShowingChat,
    appendMessage,
    sendMessage,
    views,
    activeView,
    activeViewId,
    setViews,
    setActiveViewId,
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

export function IQPanelProvider({ children, handleFetch }: IQPanelProviderProps) {

  return (
    <ChatProvider handleFetch={handleFetch}>
      <IQPanelProviderInner>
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


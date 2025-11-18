'use client';

import React from 'react';
import { ArrowLeft, MessageSquare, History, Plus } from 'lucide-react';
import { IQPanelChatMessages } from './IQPanelChatMessages';
import { IQPanelChatInput } from './IQPanelChatInput';
import { IQPanelChatQuickActions } from './IQPanelChatQuickActions';
import { useIqPanel } from './IqPanelProvider';
import { Button } from '../../../shared/ui/Button/Button';

interface IQPanelMainProps {
    // Minimal props since components will use context
}

export const IQPanelMain: React.FC<IQPanelMainProps> = () => {
    const {
        activeView,
        isShowingChat,
        setIsShowingChat,
        showChatEnabled,
        bottomComponent,
        chatConversations,
        activeConversationId,
        loadChatConversation,
        startChatConversation,
    } = useIqPanel();
    const [isHistoryOpen, setIsHistoryOpen] = React.useState(true);

    const handleStartNewChat = React.useCallback(() => {
        startChatConversation();
        setIsHistoryOpen(true);
        setIsShowingChat(true);
    }, [startChatConversation, setIsShowingChat]);

    const formatTimestamp = React.useCallback((value?: string) => {
        if (!value) return '';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return '';
        }
        return date.toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    }, []);

    if (!showChatEnabled) {
        return (
            <div className="w-full h-full flex flex-col px-2 pb-3">
                <div className="flex-1 overflow-hidden min-h-0">
                    <div className="h-full overflow-y-auto px-2">{activeView?.mainComponent}</div>
                </div>
                {bottomComponent && <div className="flex-shrink-0 mt-auto">{bottomComponent}</div>}
            </div>
        );
    }

    return (
        <div className="w-full h-full flex flex-col px-2 pb-3">
            {isShowingChat && (
                <div className="flex items-center justify-between mb-3 flex-shrink-0 gap-2">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setIsShowingChat(false)}
                            className="flex items-center gap-2 px-2"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="gap-2 px-2"
                            onClick={() => setIsHistoryOpen((prev) => !prev)}
                        >
                            <History className="w-4 h-4" />
                            {isHistoryOpen ? 'Hide history' : 'Show history'}
                        </Button>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={handleStartNewChat}
                    >
                        <Plus className="w-3 h-3" />
                        New chat
                    </Button>
                </div>
            )}

            <div className="flex-1 overflow-hidden min-h-0">
                {isShowingChat ? (
                    <div className="flex h-full gap-4">
                        {isHistoryOpen && (
                            <div className="w-48 flex-shrink-0 border rounded-lg bg-card flex flex-col overflow-hidden">
                                <div className="px-4 py-3 border-b">
                                    <p className="text-sm font-semibold">Recent chats</p>
                                    <p className="text-xs text-muted-foreground">Select a thread to resume</p>
                                </div>
                                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                    {chatConversations.length === 0 && (
                                        <div className="text-xs text-muted-foreground text-center py-6">
                                            No chats yet. Start a conversation to see it here.
                                        </div>
                                    )}
                                    {chatConversations.map((conversation) => {
                                        const title = conversation.title?.trim() || 'Untitled chat';
                                        const lastMessage = conversation.lastMessage?.trim();
                                        const preview = lastMessage
                                            ? (lastMessage.length > 70 ? `${lastMessage.slice(0, 70)}…` : lastMessage)
                                            : 'Draft chat';
                                        return (
                                            <button
                                                key={conversation.id}
                                                type="button"
                                                onClick={() => loadChatConversation(conversation.id)}
                                                className={`w-full text-left rounded-md border px-3 py-2 transition-colors ${
                                                    conversation.id === activeConversationId
                                                        ? 'border-primary bg-primary/5'
                                                        : 'border-transparent hover:bg-muted/50'
                                                }`}
                                            >
                                                <p className="text-xs text-muted-foreground">
                                                    {formatTimestamp(conversation.updatedAt)}
                                                </p>
                                                <p className="text-sm font-medium truncate">
                                                    {title.length > 40 ? `${title.slice(0, 40)}…` : title}
                                                </p>
                                                <p className="text-xs text-muted-foreground truncate">
                                                    {preview}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                        <div className="flex-1 flex flex-col min-w-0">
                            <div className="flex-1 min-h-0">
                                <IQPanelChatMessages />
                            </div>
                            <div className="flex flex-col space-y-2 flex-shrink-0 mt-3">
                                <IQPanelChatQuickActions />
                                <IQPanelChatInput />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-full overflow-y-auto px-2 relative">
                        {activeView?.mainComponent}
                        <div className="sticky bottom-4 z-10 w-full pointer-events-none" style={{ height: 0 }}>
                            <div className="absolute right-4 pointer-events-auto">
                                <Button
                                    size="sm"
                                    className="gap-2 shadow-lg"
                                    onClick={() => setIsShowingChat(true)}
                                >
                                    <MessageSquare className="h-4 w-4" />
                                    Ask AI
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {isShowingChat ? null : (
                bottomComponent && <div className="flex-shrink-0 mt-auto">{bottomComponent}</div>
            )}
        </div>
    );
};

export default IQPanelMain;

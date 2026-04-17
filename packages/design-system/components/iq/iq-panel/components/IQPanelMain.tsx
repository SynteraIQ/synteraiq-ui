'use client';

import React from 'react';
import { ArrowLeft, MessageSquare, History, Plus, Trash2, MoreVertical, RefreshCw } from 'lucide-react';
import { IQPanelChatMessages } from './IQPanelChatMessages';
import { IQPanelChatInput } from './IQPanelChatInput';
import { FloatingChatButton } from './FloatingChatButton';
import { useIqPanel } from './IqPanelProvider';
import { Button } from '../../../shared/ui/Button/Button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../../../shared/ui/DropdownMenu/DropdownMenu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '../../../../shadcn/dialog';
import { Skeleton } from '../../../../shadcn/skeleton';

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
        clearCurrentConversation,
        clearAllConversations,
        deleteConversation,
        isLoadingSessions,
        refreshSessions,
        hideRecentChatsSidebar = false,
    } = useIqPanel();
    const [isHistoryOpen, setIsHistoryOpen] = React.useState(true);
    const [showClearAllDialog, setShowClearAllDialog] = React.useState(false);
    const [isClearing, setIsClearing] = React.useState(false);
    const [deletingConversationId, setDeletingConversationId] = React.useState<string | null>(null);

    const handleStartNewChat = React.useCallback(() => {
        startChatConversation();
        setIsHistoryOpen(true);
        setIsShowingChat(true);
    }, [startChatConversation, setIsShowingChat]);

    const handleClearCurrent = React.useCallback(async () => {
        setIsClearing(true);
        try {
            await clearCurrentConversation();
        } catch (error) {
            console.error('Failed to clear current conversation:', error);
        } finally {
            setIsClearing(false);
        }
    }, [clearCurrentConversation]);

    const handleClearAll = React.useCallback(async () => {
        setIsClearing(true);
        try {
            await clearAllConversations();
            setShowClearAllDialog(false);
        } catch (error) {
            console.error('Failed to clear all conversations:', error);
        } finally {
            setIsClearing(false);
        }
    }, [clearAllConversations]);

    const handleRefresh = React.useCallback(async () => {
        try {
            await refreshSessions();
        } catch (error) {
            console.error('Failed to refresh sessions:', error);
        }
    }, [refreshSessions]);

    const handleDeleteConversation = React.useCallback(async (conversationId: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent loading the conversation
        setDeletingConversationId(conversationId);
        try {
            await deleteConversation(conversationId);
        } catch (error) {
            console.error('Failed to delete conversation:', error);
        } finally {
            setDeletingConversationId(null);
        }
    }, [deleteConversation]);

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
            <div className="flex h-full min-h-0 w-full flex-col px-2 pb-3">
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                    {activeView?.mainComponent}
                </div>
                {bottomComponent && <div className="mt-auto shrink-0">{bottomComponent}</div>}
            </div>
        );
    }

    return (
        <>
            {/* Floating "Ask AI" button - fixed position fallback for pages without pagination */}
            {/* Pages with pagination show the button below pagination instead */}
            <FloatingChatButton position="fixed" />
            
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
                        {!hideRecentChatsSidebar && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="gap-2 px-2"
                            onClick={() => setIsHistoryOpen((prev) => !prev)}
                        >
                            <History className="w-4 h-4" />
                            {isHistoryOpen ? 'Hide history' : 'Show history'}
                        </Button>
                        )}
                    </div>
                    {!hideRecentChatsSidebar && (
                    <div className="flex items-center gap-1">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreVertical className="w-4 h-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                    onClick={handleRefresh}
                                    disabled={isLoadingSessions}
                                >
                                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoadingSessions ? 'animate-spin' : ''}`} />
                                    Refresh history
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={handleClearCurrent}
                                    disabled={!activeConversationId || isClearing}
                                    className="text-destructive focus:text-destructive"
                                >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Clear current chat
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => setShowClearAllDialog(true)}
                                    disabled={chatConversations.length === 0 || isClearing}
                                    className="text-destructive focus:text-destructive"
                                >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Clear all history
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    )}
                </div>
            )}

            <div className="flex-1 overflow-hidden min-h-0">
                {isShowingChat ? (
                    <div className="flex h-full gap-4">
                        {!hideRecentChatsSidebar && isHistoryOpen && (
                            <div className="w-48 flex-shrink-0 border rounded-lg bg-card flex flex-col overflow-hidden">
                                <div className="p-2 border-b">
                                    <Button
                                        variant="default"
                                        size="sm"
                                        className="w-full gap-2"
                                        onClick={handleStartNewChat}
                                    >
                                        <Plus className="w-4 h-4" />
                                        New chat
                                    </Button>
                                </div>
                                <div className="px-4 py-2 border-b">
                                    <p className="text-xs font-medium text-muted-foreground">Recent chats</p>
                                </div>
                                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                    {isLoadingSessions && chatConversations.length === 0 && (
                                        <>
                                            {[1, 2, 3].map((i) => (
                                                <div key={i} className="rounded-md border border-transparent px-3 py-2 space-y-2">
                                                    <Skeleton className="h-3 w-16" />
                                                    <Skeleton className="h-4 w-full" />
                                                    <Skeleton className="h-3 w-3/4" />
                                                </div>
                                            ))}
                                        </>
                                    )}
                                    {!isLoadingSessions && chatConversations.length === 0 && (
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
                                        const isDeleting = deletingConversationId === conversation.id;
                                        return (
                                            <div
                                                key={conversation.id}
                                                className={`group relative w-full text-left rounded-md border px-3 py-2 transition-all cursor-pointer ${
                                                    conversation.id === activeConversationId
                                                        ? 'border-primary bg-primary/5'
                                                        : 'border-transparent hover:bg-muted/50'
                                                } ${isDeleting ? 'opacity-50 pointer-events-none' : ''}`}
                                                onClick={() => loadChatConversation(conversation.id)}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleDeleteConversation(conversation.id, e)}
                                                    disabled={isDeleting}
                                                    className="absolute right-2 top-2 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
                                                    title="Delete conversation"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                                <p className="text-xs text-muted-foreground">
                                                    {formatTimestamp(conversation.updatedAt)}
                                                </p>
                                                <p className="text-sm font-medium truncate pr-6">
                                                    {title.length > 40 ? `${title.slice(0, 40)}…` : title}
                                                </p>
                                                <p className="text-xs text-muted-foreground truncate">
                                                    {preview}
                                                </p>
                                            </div>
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
                                <IQPanelChatInput />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-full overflow-y-auto px-2">
                        {activeView?.mainComponent}
                    </div>
                )}
            </div>

            {isShowingChat ? null : (
                bottomComponent && <div className="flex-shrink-0 mt-auto">{bottomComponent}</div>
            )}
        </div>

        {/* Clear All Confirmation Dialog */}
        {!hideRecentChatsSidebar && (
        <Dialog open={showClearAllDialog} onOpenChange={setShowClearAllDialog}>
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>Clear all chat history?</DialogTitle>
                    <DialogDescription>
                        This will permanently delete all {chatConversations.length} conversation{chatConversations.length !== 1 ? 's' : ''} from your history.
                        This action cannot be undone.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => setShowClearAllDialog(false)}
                        disabled={isClearing}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={handleClearAll}
                        disabled={isClearing}
                    >
                        {isClearing ? 'Clearing...' : 'Clear all'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        )}
        </>
    );
};

export default IQPanelMain;

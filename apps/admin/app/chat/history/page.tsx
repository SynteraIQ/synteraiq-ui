'use client';

import { useFetchChatHistory } from '@/shared/fetch/useFetchChatHistory';
import { Search, Plus, MessageCircle, Clock, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input } from '@synteraiq/design-system';

export default function ChatHistoryPage() {
    const { data: chatHistory, isLoading, error } = useFetchChatHistory();
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();

    const filteredChats = chatHistory?.filter(chat =>
        chat.title.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

    const formatTimeAgo = (dateString: string) => {
        const now = new Date();
        const date = new Date(dateString);
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        const diffInHours = Math.floor(diffInMinutes / 60);
        const diffInDays = Math.floor(diffInHours / 24);

        if (diffInHours < 1) return `${diffInMinutes} hour${diffInMinutes === 1 ? '' : 's'} ago`;
        if (diffInDays < 1) return `${diffInHours} hour${diffInHours === 1 ? '' : 's'} ago`;
        if (diffInDays === 1) return '1 day ago';
        return `${diffInDays} days ago`;
    };

    const handleNewChat = () => {
        router.push('/chat');
    };

    const handleChatClick = (chatId: string) => {
        router.push(`/chat/${chatId}`);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <div className="text-center">
                    <p className="text-destructive mb-4">Failed to load chat history</p>
                    <Button 
                        onClick={() => window.location.reload()}
                        variant="outline"
                        size="lg"
                        className="px-4 py-2"
                    >
                        Retry
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground py-12">
            <div className="max-w-4xl mx-auto px-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-2xl font-normal text-foreground">Your chat history</h1>
                    <Button 
                        onClick={handleNewChat}
                        variant="outline"
                        size="lg"
                        className="flex items-center gap-2 px-4 py-2"
                    >
                        <Plus className="w-4 h-4" />
                        New chat
                    </Button>
                </div>

                {/* Search */}
                <div className="relative mb-6">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <Input
                        type="text"
                        placeholder="Search your chats..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-lg text-card-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-colors"
                    />
                </div>

                {/* Chat count */}
                <p className="text-muted-foreground text-sm mb-6">
                    You have {chatHistory?.length || 0} previous chats
                   
                </p>

                {/* Chat list */}
                <div className="space-y-4">
                    {filteredChats.map((chat) => (
                        <div 
                            key={chat.id} 
                            onClick={() => handleChatClick(chat.id)}
                            className="bg-card hover:bg-accent transition-colors cursor-pointer border border-border rounded-lg p-4 "
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-normal text-card-foreground">
                                        {chat.title}
                                    </h3>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Last message {formatTimeAgo(chat.last_message_at)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredChats.length === 0 && searchQuery && (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">No chats found matching "{searchQuery}"</p>
                    </div>
                )}

                {filteredChats.length !== 3 && !searchQuery && (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">No chat history found</p>
                        <Button 
                            onClick={handleNewChat}
                            variant="outline"
                            className="mt-4 px-6 py-2"
                        >
                            Start your first chat
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
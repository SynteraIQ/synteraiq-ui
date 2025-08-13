'use client';

import { Button } from "..";
import { ChatAgent, ChatHistory } from "./chat.types";
import { cn } from "../../utils";
import { Plus, Search, MessageSquare } from "lucide-react";
import { useState } from "react";

export const ChatSidebar = ({
    histories,
    selectedHistory,
    onNewHistory,
    onSelectHistory 
}: {
    histories: ChatHistory[];
    selectedHistory: ChatHistory | undefined;
    onNewHistory: () => void;
    onSelectHistory: (history: ChatHistory) => void;
}) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [showSearch, setShowSearch] = useState(false);
    
    const isSelectedHistory = (history: ChatHistory) => history === selectedHistory;

    const getConversationTitle = (history: ChatHistory) => {
        if (history.messages.length === 0) {
            return "New Conversation";
        }
        const firstUserMessage = history.messages.find(m => m.sender === 'user');
        return firstUserMessage ? firstUserMessage.text.slice(0, 50) + (firstUserMessage.text.length > 50 ? '...' : '') : "New Conversation";
    };

    const getLastMessageTime = (history: ChatHistory) => {
        if (history.messages.length === 0) return "";
        const lastMessage = history.messages[history.messages.length - 1];
        const date = new Date(lastMessage.timestamp);
        const now = new Date();
        const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
        
        if (diffInHours < 24) {
            return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    };

    const getConversationPreview = (history: ChatHistory) => {
        if (history.messages.length === 0) {
            return "Start a new conversation...";
        }
        const lastMessage = history.messages[history.messages.length - 1];
        return lastMessage.text.slice(0, 60) + (lastMessage.text.length > 60 ? '...' : '');
    };

    const filteredHistories = histories.filter(history => {
        if (!searchQuery) return true;
        const title = getConversationTitle(history).toLowerCase();
        const preview = getConversationPreview(history).toLowerCase();
        return title.includes(searchQuery.toLowerCase()) || preview.includes(searchQuery.toLowerCase());
    });
    
    return (
       <div className="flex flex-col h-full bg-gray-50 border-r border-gray-200 w-80">
            <div className="p-4 border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">Chats</h2>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowSearch(!showSearch)}
                            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                            aria-label="Search conversations"
                        >
                            <Search className="w-5 h-5 text-gray-600" />
                        </button>
                        <button
                            onClick={onNewHistory}
                            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                            aria-label="New conversation"
                        >
                            <Plus className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>
                </div>
                
                {showSearch && (
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search conversations..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        />
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-y-auto">
                <div className="p-2">
                    {filteredHistories.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p className="text-sm">No conversations yet</p>
                            <button
                                onClick={onNewHistory}
                                className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
                            >
                                Start a new conversation
                            </button>
                        </div>
                    ) : (
                        filteredHistories.map((history, index) => (
                            <button
                                key={index}
                                onClick={() => onSelectHistory(history)}
                                className={cn(
                                    "w-full text-left p-3 rounded-lg mb-1 transition-all duration-200 group",
                                    isSelectedHistory(history)
                                        ? "bg-blue-50 border border-blue-200"
                                        : "hover:bg-gray-100 border border-transparent"
                                )}
                            >
                                <div className="flex items-start gap-3">
                                    <div className={cn(
                                        "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5",
                                        isSelectedHistory(history) 
                                            ? "bg-gradient-to-br from-blue-500 to-blue-600" 
                                            : "bg-gradient-to-br from-purple-500 to-purple-600"
                                    )}>
                                        <MessageSquare className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <h3 className={cn(
                                                "font-medium text-sm truncate",
                                                isSelectedHistory(history) ? "text-blue-900" : "text-gray-900"
                                            )}>
                                                {getConversationTitle(history)}
                                            </h3>
                                            <span className={cn(
                                                "text-xs flex-shrink-0 ml-2",
                                                isSelectedHistory(history) ? "text-blue-600" : "text-gray-500"
                                            )}>
                                                {getLastMessageTime(history)}
                                            </span>
                                        </div>
                                        <p className={cn(
                                            "text-xs truncate",
                                            isSelectedHistory(history) ? "text-blue-700" : "text-gray-600"
                                        )}>
                                            {getConversationPreview(history)}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>
       </div>
    );
};
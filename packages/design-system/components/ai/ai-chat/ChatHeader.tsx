'use client';

import { ChatAgent, ChatHistory } from "./chat.types";
import { cn } from "../../../utils";
import { Settings, MessageSquare } from "lucide-react";

export const ChatHeader = ({
    conversation,
    agent,
    onSettingsClick
}: {
    conversation?: ChatHistory;
    agent: ChatAgent;
    onSettingsClick?: () => void;
}) => {
    const getConversationTitle = () => {
        if (!conversation || conversation.messages.length === 0) {
            return "New Conversation";
        }
        const firstUserMessage = conversation.messages.find(m => m.sender === 'user');
        return firstUserMessage ? firstUserMessage.text.slice(0, 50) + (firstUserMessage.text.length > 50 ? '...' : '') : "New Conversation";
    };
    
    return (
        <div className="sticky top-0 z-50 w-full border-b bg-white">
            <div className="flex h-14 items-center justify-between px-4 md:px-6">
                {/* Left side - Title and Agent info */}
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                        ""
                    )}>
                        {agent.styling?.icon || <MessageSquare className="w-4 h-4 text-white" />}
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-sm font-semibold text-gray-900">
                            {getConversationTitle()}
                        </h1>
                        <span className="text-xs text-gray-500">
                            AI Assistant •  {agent.name}
                        </span>
                    </div>
                </div>
                
                {/* Right side - Settings button */}
                <button
                    onClick={onSettingsClick}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    aria-label="Settings"
                >
                    <Settings className="w-5 h-5 text-gray-600" />
                </button>
            </div>
        </div>
    );
}
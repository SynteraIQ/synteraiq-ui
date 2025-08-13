'use client';

import { Button } from "..";
import { ChatAgent } from "./chat.types";
import { cn } from "../../utils";

export const ChatNavbar = ({
    title,
    agents,
    selectedAgent,
    onSelectAgent 
}: {
    title: string;
    agents: ChatAgent[];
    selectedAgent: ChatAgent;
    onSelectAgent: (agent: ChatAgent) => void;
}) => {
    const isSelectedAgent = (agent: ChatAgent) => agent.name === selectedAgent.name;
    
    return (
        <div className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center px-4 md:px-6">
                {/* Title - Hidden on mobile, visible on tablet and up */}
                <div className="hidden md:flex md:flex-1">
                    <h1 className="text-lg font-semibold tracking-tight md:text-xl">
                        {title}
                    </h1>
                </div>
                
                {/* Agent Selector - Centered */}
                <div className="flex flex-1 items-center justify-center">
                    <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2">
                        {agents.map((agent) => (
                            <Button
                                key={agent.name}
                                variant={isSelectedAgent(agent) ? "default" : "outline"}
                                size="sm"
                                onClick={() => onSelectAgent(agent)}
                                className={cn(
                                    "flex items-center gap-1 sm:gap-1.5 md:gap-2",
                                    "px-2 sm:px-3 md:px-4 py-1.5 md:py-2",
                                    "transition-all duration-200 ease-in-out",
                                    "hover:scale-105 active:scale-95",
                                    "min-w-0 flex-shrink-0",
                                    isSelectedAgent(agent) && [
                                        "bg-primary text-primary-foreground",
                                        "shadow-sm ring-2 ring-primary/20"
                                    ]
                                )}
                            >
                                {agent.styling?.icon && (
                                    <span className="text-sm sm:text-base md:text-lg flex-shrink-0">
                                        {agent.styling.icon}
                                    </span>
                                )}
                                <span className="text-xs sm:text-xs md:text-sm font-medium truncate">
                                    {agent.name}
                                </span>
                            </Button>
                        ))}
                    </div>
                </div>
                
                {/* Selected Agent Indicator - Shows on tablet and up */}
                <div className="hidden md:flex md:flex-1 md:justify-end">
                    <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-1.5">
                        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-sm font-medium text-muted-foreground">
                            Active: {selectedAgent.name}
                        </span>
                    </div>
                </div>
            </div>
            
            {/* Mobile Title and Status Bar */}
            <div className="flex md:hidden items-center justify-between px-4 py-2 border-t bg-muted/50">
                <h2 className="text-sm font-medium truncate flex-1">
                    {title}
                </h2>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    {selectedAgent.name}
                </div>
            </div>
        </div>
    );
};
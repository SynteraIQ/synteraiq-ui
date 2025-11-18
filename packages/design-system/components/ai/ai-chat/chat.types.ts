import type { ReactNode } from 'react';

export interface BaseComponentSchema {
    id?: string;
    type: string;
    layout?: Record<string, unknown>;
    props: Record<string, unknown>;
}

export type ChatAgent = {
    mode: string;
    name: string;
    welcomeMessage: string;
    description: string;
    suggestedTopics: SuggestedTopic[];
    styling?: {
        icon?: ReactNode;
    }
}

export type SuggestedTopic = {
    title: string;
    description?: string;
    icon?: ReactNode;
    onClick?: () => void;
    href?: string;
    mockResponse?: string;
};

export interface Message {
    id: string;
    text: string;
    component?: ReactNode;
    sender: 'user' | 'bot';
    timestamp: string;
    dynamicSchema?: BaseComponentSchema;
    dynamicSchemas?: BaseComponentSchema[];
    dynamicMeta?: Record<string, unknown>;
    dynamicStatus?: string;
    dynamicError?: string;
    appliedFilters?: Record<string, any>; // Added for filter chips display
}


export interface ChatHistory {
    messages: Message[];
    agent: ChatAgent;
}

export interface ConversationSummary {
    id: string;
    title: string;
    updatedAt: string;
    lastMessage?: string;
    contextType?: string;
    contextId?: string;
    contextLabel?: string;
}


export interface ChatResponseData {
    type: string;
    payload?: unknown;
    schema?: BaseComponentSchema;
    component?: ReactNode;
    meta?: Record<string, unknown>;
    status?: string;
    error?: string;
    [key: string]: unknown;
}

export interface ChatResponse {
    success: boolean;
    response: {
        id: string;
        text: string;
        timestamp: string;
        agent?: string;
        metadata?: Record<string, any>;
        data?: ChatResponseData;
        dynamic_components?: BaseComponentSchema[];
        applied_filters?: Record<string, any>; // Added for filter tracking
    };
    session_id?: string;
}

export interface ChatSuggestion {
    id: string;
    title: string;
    prompt: string;
    description?: string;
    contexts?: string[];
    keywords?: string[];
    autoSend?: boolean;
}
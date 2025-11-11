import type { BaseComponentSchema } from '../../dynamic-dashboards';

export type ChatAgent = {
    mode: string;
    name: string;
    welcomeMessage: string;
    description: string;
    suggestedTopics: SuggestedTopic[];
    styling?: {
        icon?: React.ReactNode;
    }
}

export type SuggestedTopic = {
    title: string;
    description?: string;
    icon?: React.ReactNode;
    onClick?: () => void;
    href?: string;
    mockResponse?: string;
};

export interface Message {
    id: string;
    text: string;
    component?: React.ReactNode;
    sender: 'user' | 'bot';
    timestamp: string;
    dynamicSchema?: BaseComponentSchema;
    dynamicSchemas?: BaseComponentSchema[];
    dynamicMeta?: Record<string, unknown>;
    dynamicStatus?: string;
    dynamicError?: string;
}


export interface ChatHistory {
    messages: Message[];
    agent: ChatAgent;
}


export interface ChatResponseData {
    type: string;
    payload?: unknown;
    schema?: BaseComponentSchema;
    component?: React.ReactNode;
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
    };
    session_id?: string;
}
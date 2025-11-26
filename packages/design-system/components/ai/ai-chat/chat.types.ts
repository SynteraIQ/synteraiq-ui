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

// ========== Streaming Types ==========

/**
 * Types of streaming chunks from SSE endpoint
 */
export type StreamingChunkType =
    | 'content'       // Text content chunk
    | 'tool_start'    // Tool execution starting
    | 'tool_result'   // Tool execution result
    | 'suggestions'   // Follow-up suggestions
    | 'error'         // Error occurred
    | 'done';         // Stream complete

/**
 * Streaming chat chunk from SSE endpoint
 */
export interface StreamingChatChunk {
    type: StreamingChunkType;

    // For content chunks
    chunk?: string;

    // For tool chunks
    tool_name?: string;
    tool_result?: Record<string, unknown>;

    // For dynamic components (can come with tool_result or at end)
    dynamic_components?: BaseComponentSchema[];

    // For suggestions
    suggestions?: string[];

    // For error chunks
    error?: string;
    code?: string;

    // For done chunks
    session_id?: string;
    message_id?: string;

    // Metadata
    timestamp?: string;
}

/**
 * Options for streaming message handler
 */
export interface StreamingMessageOptions {
    onChunk?: (chunk: StreamingChatChunk) => void;
    onContent?: (text: string, fullText: string) => void;
    onToolStart?: (toolName: string) => void;
    onToolResult?: (result: Record<string, unknown>, components?: BaseComponentSchema[]) => void;
    onSuggestions?: (suggestions: string[]) => void;
    onError?: (error: string, code?: string) => void;
    onComplete?: (sessionId?: string, messageId?: string) => void;
}
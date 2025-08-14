export interface ChatMessage {
    id: string;
    content: string;
    role: 'user' | 'assistant';
    timestamp: string;
    tokens_used?: number;
    model?: string;
}

export interface ChatHistory {
    id: string;
    title: string;
    created_at: string;
    updated_at: string;
    last_message_at: string;
    message_count: number;
    total_tokens?: number;
    model?: string;
    messages?: ChatMessage[];
}
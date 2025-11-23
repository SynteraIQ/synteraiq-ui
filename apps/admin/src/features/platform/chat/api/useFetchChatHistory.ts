import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useQuery } from '@tanstack/react-query';

// Define ChatHistory interface locally until proper types file is created
interface ChatHistory {
    id: string;
    title: string;
    created_at: string;
    updated_at: string;
    last_message_at: string;
    message_count: number;
    total_tokens: number;
    model: string;
}

export const mockChatHistory: ChatHistory[] = [
    {
        id: "chat-001",
        title: "Random Text Input",
        created_at: "2025-08-13T10:00:00Z",
        updated_at: "2025-08-13T10:30:00Z",
        last_message_at: "2025-08-13T10:30:00Z",
        message_count: 8,
        total_tokens: 1250,
        model: "claude-3-sonnet"
    },
    {
        id: "chat-002",
        title: "TypeScript ChatAgent Configuration",
        created_at: "2025-08-12T14:00:00Z",
        updated_at: "2025-08-12T15:20:00Z",
        last_message_at: "2025-08-12T15:20:00Z",
        message_count: 12,
        total_tokens: 2100,
        model: "claude-3-sonnet"
    },
    {
        id: "chat-003",
        title: "Docker Multi-Platform Build Performance",
        created_at: "2025-08-11T09:15:00Z",
        updated_at: "2025-08-11T10:45:00Z",
        last_message_at: "2025-08-11T10:45:00Z",
        message_count: 15,
        total_tokens: 3200,
        model: "claude-3-sonnet"
    },
    {
        id: "chat-004",
        title: "Dashboard Relocation in Proposal Module",
        created_at: "2025-08-10T16:30:00Z",
        updated_at: "2025-08-10T17:15:00Z",
        last_message_at: "2025-08-10T17:15:00Z",
        message_count: 6,
        total_tokens: 890,
        model: "claude-3-haiku"
    },
    {
        id: "chat-005",
        title: "Untitled",
        created_at: "2025-08-09T11:20:00Z",
        updated_at: "2025-08-09T11:45:00Z",
        last_message_at: "2025-08-09T11:45:00Z",
        message_count: 4,
        total_tokens: 520,
        model: "claude-3-haiku"
    },
    {
        id: "chat-006",
        title: "CapEx Message Suggestions Format",
        created_at: "2025-08-08T13:10:00Z",
        updated_at: "2025-08-08T14:30:00Z",
        last_message_at: "2025-08-08T14:30:00Z",
        message_count: 9,
        total_tokens: 1680,
        model: "claude-3-sonnet"
    },
    {
        id: "chat-007",
        title: "TypeScript Proposal Interface Definition",
        created_at: "2025-08-07T08:45:00Z",
        updated_at: "2025-08-07T09:30:00Z",
        last_message_at: "2025-08-07T09:30:00Z",
        message_count: 7,
        total_tokens: 1150,
        model: "claude-3-sonnet"
    },
    {
        id: "chat-008",
        title: "React useRef Textarea Value",
        created_at: "2025-08-06T15:20:00Z",
        updated_at: "2025-08-06T15:50:00Z",
        last_message_at: "2025-08-06T15:50:00Z",
        message_count: 5,
        total_tokens: 720,
        model: "claude-3-haiku"
    }
];

export const useFetchChatHistory = () => {
    return useQuery<ChatHistory[]>({
        queryKey: ['chatHistory'],
        queryFn: async () => {
            // mock data for development - commented out to use real API
            return mockChatHistory;

            const response = await fetchClient(`/chat/history`);

            if (!response.ok) {
                throw new Error('Failed to fetch chat history');
            }

            const data = await response.json();
            return data || [];
        },
    });
};
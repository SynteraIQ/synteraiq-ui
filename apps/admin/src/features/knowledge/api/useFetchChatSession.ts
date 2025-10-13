import { useQuery } from '@tanstack/react-query';
import { fetchChatSession } from './chat-session-api';
import { GetChatSessionResponse } from '../model/types';

/**
 * React Query hook to fetch a single chat session with messages
 * @param sessionId - The chat session ID to fetch
 * @param enabled - Whether the query should be enabled
 */
export function useFetchChatSession(sessionId: string | null, enabled: boolean = true) {
    return useQuery<GetChatSessionResponse, Error>({
        queryKey: ['chat-session', sessionId],
        queryFn: () => {
            if (!sessionId) {
                throw new Error('Session ID is required');
            }
            return fetchChatSession(sessionId);
        },
        enabled: enabled && !!sessionId,
        staleTime: 10000, // 10 seconds
    });
}


import { useQuery } from '@tanstack/react-query';
import { fetchChatSessions } from './chat-session-api';
import { ListChatSessionsRequest, ListChatSessionsResponse } from '../model/types';

/**
 * React Query hook to fetch chat sessions for a workspace
 * @param workspaceId - The workspace ID to fetch sessions for
 * @param options - Additional query options (limit, offset)
 */
export function useFetchChatSessions(
    workspaceId: string,
    options?: { limit?: number; offset?: number; enabled?: boolean }
) {
    return useQuery<ListChatSessionsResponse, Error>({
        queryKey: ['chat-sessions', workspaceId, options?.limit, options?.offset],
        queryFn: () => fetchChatSessions({
            workspace_id: workspaceId,
            limit: options?.limit,
            offset: options?.offset
        }),
        enabled: options?.enabled !== false && !!workspaceId,
        staleTime: 30000, // 30 seconds
    });
}


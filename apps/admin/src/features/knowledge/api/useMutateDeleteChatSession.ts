import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteChatSession } from './chat-session-api';
import { DeleteChatSessionResponse } from '../model/types';

interface DeleteSessionParams {
    sessionId: string;
    workspaceId: string;
}

/**
 * React Query mutation hook to delete a chat session
 */
export function useMutateDeleteChatSession() {
    const queryClient = useQueryClient();

    return useMutation<DeleteChatSessionResponse, Error, DeleteSessionParams>({
        mutationFn: ({ sessionId }: DeleteSessionParams) => deleteChatSession(sessionId),
        onSuccess: (_, variables) => {
            // Invalidate both the specific session and the sessions list
            queryClient.invalidateQueries({
                queryKey: ['chat-session', variables.sessionId]
            });
            queryClient.invalidateQueries({
                queryKey: ['chat-sessions', variables.workspaceId]
            });
        },
    });
}


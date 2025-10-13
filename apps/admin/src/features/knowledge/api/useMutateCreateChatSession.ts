import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createChatSession } from './chat-session-api';
import { CreateChatSessionRequest, CreateChatSessionResponse } from '../model/types';

/**
 * React Query mutation hook to create a new chat session
 */
export function useMutateCreateChatSession() {
    const queryClient = useQueryClient();

    return useMutation<CreateChatSessionResponse, Error, CreateChatSessionRequest>({
        mutationFn: createChatSession,
        onSuccess: (data) => {
            // Invalidate the chat sessions list to include the new session
            queryClient.invalidateQueries({
                queryKey: ['chat-sessions', data.session.workspace_id]
            });
        },
    });
}


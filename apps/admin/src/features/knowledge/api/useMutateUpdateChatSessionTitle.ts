import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateChatSessionTitle } from './chat-session-api';
import { UpdateChatSessionTitleRequest, UpdateChatSessionTitleResponse } from '../model/types';

interface UpdateTitleParams {
    sessionId: string;
    request: UpdateChatSessionTitleRequest;
}

/**
 * React Query mutation hook to update a chat session title
 */
export function useMutateUpdateChatSessionTitle() {
    const queryClient = useQueryClient();

    return useMutation<UpdateChatSessionTitleResponse, Error, UpdateTitleParams>({
        mutationFn: ({ sessionId, request }: UpdateTitleParams) =>
            updateChatSessionTitle(sessionId, request),
        onSuccess: (data, variables) => {
            // Invalidate both the specific session and the sessions list
            queryClient.invalidateQueries({
                queryKey: ['chat-session', variables.sessionId]
            });
            queryClient.invalidateQueries({
                queryKey: ['chat-sessions', data.session.workspace_id]
            });
        },
    });
}


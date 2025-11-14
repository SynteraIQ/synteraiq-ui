import { useMutation } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { BaseComponentSchema, ChatResponseData } from '@synteraiq/design-system';

export interface ChatMessageParams {
  message: string;
  agent_type?: string;
  session_id?: string;
  context?: Record<string, any>;
}

export interface ChatMessageResponse {
  success: boolean;
  response: {
    id: string;
    text: string;
    timestamp: string;
    agent: string;
    metadata?: Record<string, any>;
    data?: ChatResponseData;
    dynamic_components?: BaseComponentSchema[];
  };
  session_id?: string;
}

export const useMutateChatMessage = () => {
  return useMutation<ChatMessageResponse, Error, ChatMessageParams>({
    mutationFn: async ({ message, agent_type = 'general', session_id, context }) => {
      const response = await fetchClient('/chat/message', {
        method: 'POST',
        body: JSON.stringify({
          message,
          agent_type,
          session_id,
          context: {
            ...context,
            current_page: window.location.pathname
          }
        }),
        authRequired: true,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        // Handle specific error cases
        if (response.status === 401) {
          throw new Error('Authentication required. Please log in again.');
        } else if (response.status === 500) {
          throw new Error('Server error. Please try again later.');
        } else {
          throw new Error(errorData?.detail || `Request failed with status: ${response.status}`);
        }
      }

      const data = await response.json();
      return data as ChatMessageResponse;
    },
  });
};
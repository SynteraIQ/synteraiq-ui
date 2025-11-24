import { useMutation } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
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

/**
 * Derive page type from pathname.
 * 
 * Returns:
 * - "list" for list pages (e.g., /proposals, /aop, /users)
 * - "detail" for detail pages (e.g., /proposals/[id], /users/[id])
 * - "general" for other pages
 */
function derivePageType(pathname: string): string {
  if (!pathname) return 'general';
  
  // Check for detail pages (contain UUID pattern or [id] segments)
  const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  if (uuidPattern.test(pathname)) {
    return 'detail';
  }
  
  // Check for common list page patterns
  const listPagePatterns = [
    '/proposals',
    '/approvals',
    '/aop',
    '/projects',
    '/budget',
    '/users',
    '/roles',
    '/departments',
    '/business-roles',
    '/platform-roles',
    '/audit',
  ];
  
  // Check if pathname ends with a list page pattern
  if (listPagePatterns.some(pattern => pathname.endsWith(pattern))) {
    return 'list';
  }
  
  // Default to general
  return 'general';
}

export const useMutateChatMessage = () => {
  return useMutation<ChatMessageResponse, Error, ChatMessageParams>({
    mutationFn: async ({ message, agent_type = 'general', session_id, context }) => {
      // Derive page_path and page_type from current location
      const page_path = typeof window !== 'undefined' ? window.location.pathname : '';
      const page_type = derivePageType(page_path);

      const response = await fetchClient('/chat/message', {
        method: 'POST',
        body: JSON.stringify({
          message,
          agent_type,
          session_id,
          context: {
            ...context,
            current_page: page_path,
            page_path: page_path,
            page_type: page_type,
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
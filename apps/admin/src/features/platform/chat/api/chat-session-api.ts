/**
 * Chat session list/delete — account-scoped via JWT (backend uses current_user.workspace_id).
 * Handover: no workspace_id in query body.
 */

import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export async function fetchChatSessions(params: { limit?: number; offset?: number } = {}) {
  const search = new URLSearchParams();
  if (params.limit != null) search.set('limit', String(params.limit));
  if (params.offset != null) search.set('offset', String(params.offset));

  const q = search.toString();
  const response = await fetchClient(`/chat/sessions${q ? `?${q}` : ''}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch chat sessions: ${response.status}`);
  }
  return response.json() as Promise<{ sessions?: unknown[]; total?: number }>;
}

export async function deleteChatSession(sessionId: string) {
  const response = await fetchClient(`/chat/sessions/${sessionId}`, { method: 'DELETE' });
  if (!response.ok && response.status !== 204) {
    throw new Error(`Failed to delete chat session: ${response.status}`);
  }
}

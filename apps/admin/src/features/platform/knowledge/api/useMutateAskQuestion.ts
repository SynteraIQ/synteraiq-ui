import { useMutation } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

function parseQaFailureMessage(status: number, payload: unknown, fallback: string): string {
  let detail = fallback;
  if (payload && typeof payload === 'object' && 'detail' in payload) {
    const d = (payload as { detail: unknown }).detail;
    if (typeof d === 'string') detail = d;
    else if (d != null) detail = JSON.stringify(d);
  }
  if (status === 429) {
    return `Too many requests. Please wait a minute and try again. ${detail}`;
  }
  return detail;
}

interface AskQuestionRequest {
  question: string;
  context?: {
    user_role?: string;
    current_task?: string;
    document_id?: string;
  };
  max_results?: number;
  chat_session_id?: string | null; // NEW: Chat session ID for conversation continuity
}

interface AskDocumentsRequest {
  question: string;
  document_ids: string[];
  manual_ids?: string[];
  context?: Record<string, any>;
  max_results?: number;
  chat_session_id?: string | null; // NEW: Chat session ID for conversation continuity
  /** vector: Pinecone only; graph: vector + knowledge-graph context */
  retrieval_mode?: 'vector' | 'graph';
}

interface AskQuestionResponse {
  answer: string;
  sources?: Array<{
    id: string;
    title: string;
    relevance_score: number;
    excerpt: string;
  }>;
  citations?: Array<{
    chunk_id: string;
    text_snippet: string;
    page?: number;
    section?: string;
    knowledge_item_id: string;
    similarity_score: number;
    source_number: number;
  }>;
  confidence: number;
  response_time?: number;
  processing_time_ms?: number;
  context_chunks_used?: number;
  total_chunks_retrieved?: number;
  query_type?: string;
  follow_up_questions?: string[];
  chat_session_id: string; // NEW: Always returned by backend
  retrieval_mode?: string;
  retrieval_metadata?: Record<string, unknown>;
}

export function useMutateAskQuestion() {
  return useMutation<AskQuestionResponse, Error, AskQuestionRequest>({
    mutationFn: async (data: AskQuestionRequest) => {
      const response = await fetchClient('/knowledge/qa/ask', {
        method: 'POST',
        body: JSON.stringify({
          question: data.question,
          context: data.context,
          max_results: data.max_results,
          chat_session_id: data.chat_session_id ?? null, // Send null if not provided
        }),
      });

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        /* non-JSON body */
      }

      if (!response.ok) {
        throw new Error(
          parseQaFailureMessage(
            response.status,
            payload,
            response.statusText || 'Question could not be answered'
          )
        );
      }

      return payload as AskQuestionResponse;
    },
  });
}

export function useMutateAskDocuments() {
  return useMutation<AskQuestionResponse, Error, AskDocumentsRequest>({
    mutationFn: async (data: AskDocumentsRequest) => {
      const response = await fetchClient('/knowledge/qa/ask-documents', {
        method: 'POST',
        body: JSON.stringify({
          question: data.question,
          document_ids: data.document_ids,
          manual_ids: data.manual_ids || [],
          context: data.context || {},
          max_results: data.max_results || 5,
          chat_session_id: data.chat_session_id ?? null, // Send null if not provided
          retrieval_mode: data.retrieval_mode ?? 'vector',
        }),
      });

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        /* non-JSON body */
      }

      if (!response.ok) {
        throw new Error(
          parseQaFailureMessage(
            response.status,
            payload,
            response.statusText || 'Sorry, I encountered an error. Please try again.'
          )
        );
      }

      return payload as AskQuestionResponse;
    },
  });
}
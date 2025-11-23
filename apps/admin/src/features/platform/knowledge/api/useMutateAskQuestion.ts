import { useMutation } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { getErrorMessage } from '@synteraiq/design-system';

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

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return response.json();
    },
  });
}

export function useMutateAskDocuments() {
  return useMutation<AskQuestionResponse, Error, AskDocumentsRequest>({
    mutationFn: async (data: AskDocumentsRequest) => {
      console.log('Sending ask-documents request with data:', data);

      const response = await fetchClient('/knowledge/qa/ask-documents', {
        method: 'POST',
        body: JSON.stringify({
          question: data.question,
          document_ids: data.document_ids,
          manual_ids: data.manual_ids || [],
          context: data.context || {},
          max_results: data.max_results || 5,
          chat_session_id: data.chat_session_id ?? null, // Send null if not provided
        }),
      });

      if (!response.ok) {
        const message = getErrorMessage(response, 'Sorry, I encountered an error. Please try again.')
        throw new Error(message)
      }

      return response.json();
    },
  });
}
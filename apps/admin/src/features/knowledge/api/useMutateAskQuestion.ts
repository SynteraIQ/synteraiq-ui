import { useMutation } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

interface AskQuestionRequest {
  question: string;
  context?: {
    user_role?: string;
    current_task?: string;
    document_id?: string;
  };
  max_results?: number;
}

interface AskDocumentsRequest {
  question: string;
  document_ids: string[];
  manual_ids?: string[];
  context?: Record<string, any>;
  max_results?: number;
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
}

export function useMutateAskQuestion() {
  return useMutation<AskQuestionResponse, Error, AskQuestionRequest>({
    mutationFn: async (data: AskQuestionRequest) => {
      const response = await fetchClient('/knowledge/qa/ask', {
        method: 'POST',
        body: JSON.stringify(data),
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
          max_results: data.max_results || 5
        }),
      });

      if (!response.ok) {
        // Try to get error details from response
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          console.error('Server error response:', errorData);
          if (errorData.detail) {
            errorMessage = errorData.detail;
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (e) {
          console.error('Could not parse error response');
        }
        throw new Error(errorMessage);
      }

      return response.json();
    },
  });
}
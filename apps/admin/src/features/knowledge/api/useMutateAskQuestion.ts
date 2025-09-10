import { useMutation } from '@tanstack/react-query';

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
}

export function useMutateAskQuestion() {
  return useMutation<AskQuestionResponse, Error, AskQuestionRequest>({
    mutationFn: async (data: AskQuestionRequest) => {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${baseUrl}/knowledge/qa/public/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${baseUrl}/knowledge/qa/public/ask-documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: data.question,
          document_ids: data.document_ids,
          context: data.context || {},
          max_results: data.max_results || 5
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return response.json();
    },
  });
}
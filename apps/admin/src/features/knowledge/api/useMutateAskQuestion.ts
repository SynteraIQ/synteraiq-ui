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
  confidence: number;
  response_time: number;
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
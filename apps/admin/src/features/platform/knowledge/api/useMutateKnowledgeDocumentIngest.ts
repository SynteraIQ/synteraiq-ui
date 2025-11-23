import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DocumentIngestRequest, DocumentIngestResponse } from '../model/types';
import { mutateKnowledgeDocumentIngest } from './knowledge-api';
import { env } from '@/src/features/platform/common/config/env';

/**
 * Hook for triggering document ingestion in the knowledge base
 * Processes uploaded documents through: parse → chunk → embed → index
 */
export const useMutateKnowledgeDocumentIngest = () => {
  const queryClient = useQueryClient();

  return useMutation<DocumentIngestResponse, Error, { docId: string; params?: DocumentIngestRequest }>({
    mutationFn: async ({ docId, params = {} }) => {
      let shouldReturnMock = false // Disabled - using real API now
      if (shouldReturnMock || env.MOCK_API_RESPONSE) {
        // Mock response - simulate API delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        const mockResponse: DocumentIngestResponse = {
          doc_id: docId,
          status: 'parsed',
          workflow_id: `workflow_${docId}_${Date.now()}`,
          message: 'Document ingestion started successfully (mock)'
        };

        // Simulate processing completion after additional delay
        setTimeout(() => {
          queryClient.setQueryData(
            ['knowledge', 'document', docId, 'status'],
            { status: 'ready' }
          );
          queryClient.invalidateQueries({ queryKey: ['knowledge', 'documents'] });
        }, 5000);

        return mockResponse;
      }

      return mutateKnowledgeDocumentIngest(docId, params);
    },
    onSuccess: (data) => {
      // Invalidate document status to reflect processing state
      queryClient.invalidateQueries({
        queryKey: ['knowledge', 'document', data.doc_id, 'status']
      });

      // Invalidate document lists to update status indicators
      queryClient.invalidateQueries({ queryKey: ['knowledge', 'documents'] });

      // If document is published, invalidate search as it's now searchable
      if (data.status === 'published') {
        queryClient.invalidateQueries({ queryKey: ['knowledge', 'search'] });
      }
    },
    onError: (error) => {
      console.error('Document ingestion failed:', error);
    }
  });
};
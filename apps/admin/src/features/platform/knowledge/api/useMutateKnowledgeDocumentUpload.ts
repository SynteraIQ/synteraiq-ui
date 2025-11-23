import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DocumentUploadRequest, DocumentUploadResponse } from '../model/types';
import { mutateKnowledgeDocumentUpload } from './knowledge-api';
import { env } from '@/src/features/platform/common/config/env';

/**
 * Hook for uploading documents to the knowledge base
 * Handles file upload with metadata including title, tags, and attributes
 */
export const useMutateKnowledgeDocumentUpload = () => {
  const queryClient = useQueryClient();

  return useMutation<DocumentUploadResponse, Error, DocumentUploadRequest>({
    mutationFn: async (documentData: DocumentUploadRequest) => {
      if (env.MOCK_API_RESPONSE) {
        // Mock response - simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        const mockResponse: DocumentUploadResponse = {
          success: true,
          data: {
            doc_id: `doc-${Date.now()}`,
            filename: documentData.file.name,
            file_url: `/storage/knowledge/mock/${documentData.file.name}`,
            file_size: documentData.file.size,
            status: 'uploaded'
          },
          message: 'Document uploaded successfully (mock)',
          timestamp: new Date().toISOString()
        };

        return mockResponse;
      }

      return mutateKnowledgeDocumentUpload(documentData);
    },
    onSuccess: (data) => {
      // Invalidate document lists to show the new upload
      queryClient.invalidateQueries({ queryKey: ['knowledge', 'documents'] });

      // Invalidate specific document if it exists in cache
      if (data.data.doc_id) {
        queryClient.invalidateQueries({
          queryKey: ['knowledge', 'document', data.data.doc_id]
        });
      }

      // Invalidate search results as the new document might be relevant
      queryClient.invalidateQueries({ queryKey: ['knowledge', 'search'] });
    },
    onError: (error) => {
      console.error('Document upload failed:', error);
    }
  });
};
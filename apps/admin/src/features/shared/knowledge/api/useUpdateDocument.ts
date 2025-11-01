import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { KnowledgeDocument } from '../model/types';
import { toast } from 'sonner';

interface UpdateDocumentRequest {
  documentId: string;
  updates: Partial<KnowledgeDocument>;
}

interface UpdateDocumentResponse {
  success: boolean;
  document: KnowledgeDocument;
  message: string;
}

export function useUpdateDocument() {
  const queryClient = useQueryClient();

  return useMutation<UpdateDocumentResponse, Error, UpdateDocumentRequest>({
    mutationFn: async ({ documentId, updates }) => {
      const response = await fetchClient(`/knowledge/documents/${documentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to update document');
      }

      return response.json();
    },
    onSuccess: (data, variables) => {
      // Invalidate queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: ['knowledge', 'document', variables.documentId] });
      queryClient.invalidateQueries({ queryKey: ['knowledge', 'documents'] });

      toast.success(data.message || 'Document updated successfully');
    },
    onError: (error) => {
      console.error('Failed to update document:', error);
      toast.error(error.message || 'Failed to update document');
    },
  });
}
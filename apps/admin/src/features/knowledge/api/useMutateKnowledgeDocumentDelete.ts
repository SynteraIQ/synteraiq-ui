import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DocumentDeleteResponse } from '../model/types';
import { deleteKnowledgeDocument } from './knowledge-api';
import { toast } from 'sonner';

/**
 * Hook for deleting a document from the knowledge base
 * Removes the document and all associated chunks from the vector database
 */
export const useMutateKnowledgeDocumentDelete = () => {
  const queryClient = useQueryClient();

  return useMutation<DocumentDeleteResponse, Error, string>({
    mutationFn: async (docId: string) => {
      return deleteKnowledgeDocument(docId);
    },
    onSuccess: (data) => {
      // Show success message
      toast.success(data.message || 'Document deleted successfully');

      // Invalidate document lists to remove the deleted document
      queryClient.invalidateQueries({ queryKey: ['knowledge', 'documents'] });

      // Invalidate specific document queries
      queryClient.invalidateQueries({ queryKey: ['knowledge', 'document', data.doc_id] });

      // Invalidate search queries as the document is no longer searchable
      queryClient.invalidateQueries({ queryKey: ['knowledge', 'search'] });
    },
    onError: (error) => {
      console.error('Failed to delete document:', error);
      toast.error(error.message || 'Failed to delete document');
    }
  });
};
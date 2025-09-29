import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateDocumentTopics } from './knowledge-api';
import { toast } from 'sonner';

interface UpdateDocumentTopicsParams {
  docId: string;
  topics: string[];
}

/**
 * Hook for updating topics of a specific document
 * Invalidates related queries after successful update
 */
export const useUpdateDocumentTopics = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ docId, topics }: UpdateDocumentTopicsParams) => {
      return updateDocumentTopics(docId, topics);
    },
    onSuccess: (data, variables) => {
      toast.success('Topics updated successfully');

      // Invalidate and refetch related queries
      queryClient.invalidateQueries({
        queryKey: ['knowledge', 'document-topics', variables.docId]
      });
      queryClient.invalidateQueries({
        queryKey: ['knowledge', 'topics']
      });
      queryClient.invalidateQueries({
        queryKey: ['knowledge', 'documents']
      });
    },
    onError: (error) => {
      toast.error(`Failed to update topics: ${error.message}`);
    }
  });
};
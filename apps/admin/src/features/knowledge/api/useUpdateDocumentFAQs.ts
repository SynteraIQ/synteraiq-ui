import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateDocumentFAQs } from './knowledge-api';
import { toast } from 'sonner';

interface UpdateDocumentFAQsParams {
  docId: string;
  faqs: string[];
}

/**
 * Hook for updating FAQs of a specific document
 * Invalidates related queries after successful update
 */
export const useUpdateDocumentFAQs = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ docId, faqs }: UpdateDocumentFAQsParams) => {
      return updateDocumentFAQs(docId, faqs);
    },
    onSuccess: (data, variables) => {
      toast.success('FAQs updated successfully');

      // Invalidate and refetch related queries
      queryClient.invalidateQueries({
        queryKey: ['knowledge', 'document-faqs', variables.docId]
      });
      queryClient.invalidateQueries({
        queryKey: ['knowledge', 'faqs', 'all']
      });
      queryClient.invalidateQueries({
        queryKey: ['knowledge', 'documents']
      });
    },
    onError: (error) => {
      toast.error(`Failed to update FAQs: ${error.message}`);
    }
  });
};
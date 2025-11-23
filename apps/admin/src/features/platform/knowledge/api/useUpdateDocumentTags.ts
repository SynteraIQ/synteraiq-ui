import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateDocumentTags } from './knowledge-api';
import { UpdateDocumentTagsRequest, UpdateDocumentTagsResponse } from '../model/types';

interface UpdateDocumentTagsParams {
  docId: string;
  request: UpdateDocumentTagsRequest;
}

/**
 * Hook to update document tags
 */
export const useUpdateDocumentTags = () => {
  const queryClient = useQueryClient();

  return useMutation<UpdateDocumentTagsResponse, Error, UpdateDocumentTagsParams>({
    mutationFn: ({ docId, request }) => updateDocumentTags(docId, request),

    // Refetch documents and tags after successful update
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge', 'documents'] });
      queryClient.invalidateQueries({ queryKey: ['knowledge', 'tags'] });
    },
  });
};
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { UploadAopProjectParams, UploadAopProjectResponse } from '../model/types';

export const useMutateUploadAopProject = () => {
  const queryClient = useQueryClient();

  return useMutation<UploadAopProjectResponse, Error, UploadAopProjectParams>({
    mutationFn: async ({ file, versionNote, fiscalYear, playbookSlug, workspaceSlug }) => {
      const formData = new FormData();
      formData.append('file', file);

      if (versionNote) {
        formData.append('version_note', versionNote);
      }
      if (fiscalYear) {
        formData.append('fiscal_year', fiscalYear.toString());
      }

      // Build URL with path-based routing: /playbooks/{playbook_slug}/aop/upload
      // Add workspace_slug as query parameter if provided
      const queryParams = new URLSearchParams();
      if (workspaceSlug) {
        queryParams.append('workspace_slug', workspaceSlug);
      }
      const queryString = queryParams.toString();
      const url = `/playbooks/${playbookSlug}/aop/upload${queryString ? `?${queryString}` : ''}`;

      const response = await fetchClient(url, {
        method: 'POST',
        body: formData,
        timeout: 120000, // 2 minute timeout for file uploads (longer timeout for large files)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        // Backend returns error in detail.message (FastAPI HTTPException format)
        const errorMessage = errorData?.detail?.message || errorData?.message || errorData?.detail || 'Failed to upload AOP project';
        throw new Error(errorMessage);
      }

      const result = await response.json();

      // Standardized backend format: {success: true, data: {...}, message: string}
      if (!result.success) {
        throw new Error(result.message || 'Upload failed');
      }

      // For mutations, data is an object (not array)
      return result.data;
    },
    onSuccess: (data) => {
      // Only invalidate queries if some rows were successful
      // Check for either total_successful or the sum of created and updated projects
      const successfulCount = data.total_successful || 
                             (data.projects_created + data.projects_updated) || 
                             0;
      
      if (successfulCount > 0) {
        // Only invalidate AOP-specific queries, not general projects
        queryClient.invalidateQueries({ queryKey: ['aop-upload-history'] });
      }
    },
  });
};
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { UploadAopProjectParams, UploadAopProjectResponse } from '../model/types';

export const useMutateUploadAopProject = () => {
  const queryClient = useQueryClient();

  return useMutation<UploadAopProjectResponse, Error, UploadAopProjectParams>({
    mutationFn: async ({ file, versionNote, fiscalYear }) => {
      const formData = new FormData();
      formData.append('file', file);
      if (versionNote) {
        formData.append('version_note', versionNote);
      }
      if (fiscalYear) {
        formData.append('fiscal_year', fiscalYear.toString());
      }

      const response = await fetchClient('/finance/capex/aop/upload', {
        method: 'POST',
        body: formData,
        timeout: 120000, // 2 minute timeout for file uploads (longer timeout for large files)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to upload AOP project');
      }

      const responseData = await response.json();
      
      // Extract the actual data from the wrapped response
      // Backend returns { success: true, data: {...actual data...}, message: string, timestamp: string }
      const data = responseData.data || responseData;
      return data;
    },
    onSuccess: (data) => {
      // Only invalidate queries if some rows were successful
      // Check for either total_successful or the sum of created and updated projects
      const successfulCount = data.total_successful || 
                             (data.projects_created + data.projects_updated) || 
                             0;
      
      if (successfulCount > 0) {
        queryClient.invalidateQueries({ queryKey: ['aop-projects'] });
        queryClient.invalidateQueries({ queryKey: ['aop-upload-history'] });
      }
    },
  });
};
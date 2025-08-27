import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { UploadAopProjectParams, UploadAopProjectResponse } from '@/types/aop';

export const useMutateUploadAopProject = () => {
  const queryClient = useQueryClient();

  return useMutation<UploadAopProjectResponse, Error, UploadAopProjectParams>({
    mutationFn: async ({ file, versionNote, fiscalYear }) => {
      console.log('=== useMutateUploadAopProject: mutationFn called ===');
      console.log('File:', file.name, 'Size:', file.size);
      console.log('Version Note:', versionNote);
      console.log('Fiscal Year:', fiscalYear);
      
      const formData = new FormData();
      formData.append('file', file);
      if (versionNote) {
        formData.append('version_note', versionNote);
      }
      if (fiscalYear) {
        formData.append('fiscal_year', fiscalYear.toString());
      }

      console.log('Making request to /finance/capex/aop/upload...');
      const response = await fetchClient('/finance/capex/aop/upload', {
        method: 'POST',
        body: formData,
        timeout: 120000, // 2 minute timeout for file uploads (longer timeout for large files)
      });

      console.log('Response received:', response.status, response.ok);

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        console.error('Upload failed:', errorData);
        throw new Error(errorData?.message || 'Failed to upload AOP project');
      }

      const data = await response.json();
      console.log('Upload success, data:', data);
      return data;
    },
    onSuccess: (data) => {
      // Only invalidate queries if some rows were successful
      if (data.total_successful > 0) {
        queryClient.invalidateQueries({ queryKey: ['aop-projects'] });
        queryClient.invalidateQueries({ queryKey: ['aop-upload-history'] });
      }
    },
  });
};
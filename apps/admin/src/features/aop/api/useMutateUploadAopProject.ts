import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { UploadAopProjectParams, UploadAopProjectResponse } from '@/types/aop';

export const useMutateUploadAopProject = () => {
  const queryClient = useQueryClient();

  return useMutation<UploadAopProjectResponse, Error, UploadAopProjectParams>({
    mutationFn: async ({ file, versionNote }) => {
      const formData = new FormData();
      formData.append('file', file);
      if (versionNote) {
        formData.append('version_note', versionNote);
      }

      const response = await fetchClient('/finance/capex/aop/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to upload AOP project');
      }

      const data = await response.json();
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aop-projects'] });
    },
  });
};
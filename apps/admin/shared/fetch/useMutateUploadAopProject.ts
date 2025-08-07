import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '../../utils/api';

interface UploadAopProjectParams {
  file: File;
  versionNote?: string;
}

interface UploadAopProjectResponse {
  success: boolean;
  version: number;
  version_note: string;
  projects_created: number;
  projects_updated: number;
  projects_skipped: number;
  total_rows: number;
  errors: string[];
  processing_time: number;
  uploaded_by: string;
  uploaded_at: string;
}

export const useMutateUploadAopProject = () => {
  const queryClient = useQueryClient();

  return useMutation<UploadAopProjectResponse, Error, UploadAopProjectParams>({
    mutationFn: async ({ file, versionNote }) => {
      const formData = new FormData();
      formData.append('file', file);
      if (versionNote) {
        formData.append('version_note', versionNote);
      }

      const response = await fetchClient('/finance/aop/upload', {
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
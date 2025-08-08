import { CreateCapexRequest, CreateCapexResponse } from '@/types/capex';
import { fetchClient } from '@/utils/api';
import { useMutation } from '@tanstack/react-query';

export const useMutateCreateCapex = () => {

  return useMutation<any, Error, CreateCapexRequest>({
    mutationFn: async (data: CreateCapexRequest): Promise<CreateCapexResponse> => {

      let body: FormData | string;

      const formData = new FormData();

      // Add all non-file fields to FormData
      const { attachments, ...otherFields } = data;

      // Add the JSON data as a field
      Object.keys(otherFields).forEach(key => {
        const value = (otherFields as any)[key];
        if (value !== undefined && value !== null) {
          if (typeof value === 'object') {
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, String(value));
          }
        }
      });

      // Add each file
      if (attachments?.length) {
        attachments.forEach((file, index) => {
          formData.append(`attachments`, file);
        });
      }

      body = formData;


      const response = await fetchClient(`/finance/capex/proposals`, {
        method: 'POST',
        body,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create CapEx proposal');
      }

      return response.json();
    }
  });
};
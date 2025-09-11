import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AutofillCapexRequest, AutofillCapexResponse } from '@/types/capex/autofill-capex';
import { appendToFormData } from '@synteraiq/design-system';

export const useMutateCapexAutofill = () => {
  return useMutation<AutofillCapexResponse, Error, AutofillCapexRequest>({
    mutationFn: async (data: AutofillCapexRequest): Promise<AutofillCapexResponse> => {
      const formData = new FormData();

      // Handle files separately since they need special treatment
      data.files.forEach((file) => {
        formData.append('files', file);
      });

      // Append all other fields with defaults
      const { files, ...restData } = data;
      appendToFormData(formData, restData, { priority: 'medium' });

      // Increase timeout for autofill requests as they process multiple files
      // Calculate dynamic timeout based on number of files (minimum 60s, +10s per file)
      const timeoutMs = Math.max(60000, 60000 + (data.files.length - 1) * 10000);
      
      const response = await fetchClient('/finance/capex/autofill', {
        method: 'POST',
        body: formData,
        silentError: true, // Don't log network errors aggressively for autofill
        timeout: timeoutMs, // Dynamic timeout based on file count
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || 'Failed to autofill CapEx proposal');
      }

      return response.json();
    },
  });
};
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { AutofillCapexRequest, AutofillCapexResponse } from '../model/autofill-types';
import { appendToFormData } from '@synteraiq/design-system';
import { buildPlaybookEndpoint } from '@/src/features/platform/common/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';

export const useMutateCapexAutofill = () => {
  const { playbookSlug } = usePlaybookRoute();

  return useMutation<AutofillCapexResponse, Error, AutofillCapexRequest>({
    mutationFn: async (data: AutofillCapexRequest): Promise<AutofillCapexResponse> => {
      if (!playbookSlug) {
        throw new Error('playbookSlug is required for autofill');
      }

      const formData = new FormData();

      // Handle files separately since they need special treatment
      data.files.forEach((file) => {
        formData.append('files', file);
      });

      // Append all other fields with defaults
      const { files, ...restData } = data;
      appendToFormData(formData, restData, { priority: 'medium' });

      // Build slug-based endpoint: /playbooks/{playbook_slug}/autofill
      const endpoint = buildPlaybookEndpoint(playbookSlug, 'autofill');
      const response = await fetchClient(endpoint, {
        method: 'POST',
        body: formData,
        silentError: true, // Don't log network errors aggressively for autofill
        // Sync autofill runs chunk LLMs per file + optional narrative pass + multiple files (bounded parallel).
        // Keep above worst-case server time so the client does not abort while the engine is still working.
        timeout: 120000, // 2 minutes
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || 'Failed to autofill CapEx proposal');
      }

      return response.json();
    },
  });
};
/**
 * Proposal Attachments API
 *
 * Handles listing and downloading proposal attachments via playbook-based routes.
 * Backend: GET /playbooks/{playbook_slug}/proposals/{proposal_id}/attachments (list),
 *          GET /playbooks/{playbook_slug}/attachments/{attachment_id}/download (single).
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient, getAuthHeaders } from '@/src/features/platform/common/utils/api-client';
import { buildProposalEndpoint } from '@/src/features/platform/common/utils/api-url-builder';
import { env } from '@/src/features/platform/common/config/env';
import { toast } from 'sonner';

export interface ProposalAttachment {
  id: string;
  filename?: string;
  file_name?: string;
  original_filename?: string;
  file_type: string;
  mime_type?: string;
  file_size: number;
  storage_path?: string;
  uploaded_at?: string;
}

interface DownloadUrlResponse {
  download_url: string;
  filename: string;
  content_type?: string;
  file_size?: number;
  expires_in_seconds?: number;
  storage_type?: 's3' | 'local';
}

/**
 * Fetch attachments for a proposal.
 * Uses playbook-based route: /playbooks/{playbookSlug}/proposals/{proposalId}/attachments.
 * Backend returns { success, data: <array>, message }.
 */
export const useProposalAttachments = (
  proposalId: string | undefined,
  playbookSlug: string = 'capex'
) => {
  return useQuery({
    queryKey: ['proposal-attachments', proposalId, playbookSlug],
    queryFn: async () => {
      if (!proposalId) {
        throw new Error('Proposal ID is required');
      }
      if (!playbookSlug) {
        throw new Error('playbookSlug is required');
      }

      const endpoint = buildProposalEndpoint(playbookSlug, `${proposalId}/attachments`);
      const response = await fetchClient(endpoint);

      if (!response.ok) {
        throw new Error('Failed to fetch attachments');
      }

      const json: { data?: ProposalAttachment[]; items?: ProposalAttachment[] } = await response.json();
      return json.data ?? json.items ?? [];
    },
    enabled: !!proposalId && !!playbookSlug,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Download a single attachment.
 * Uses playbook-based route: /playbooks/{playbookSlug}/attachments/{attachmentId}/download.
 * Returns presigned URL (JSON) for S3 or file blob for local storage.
 */
export const downloadProposalAttachment = async (
  attachmentId: string,
  playbookSlug: string,
): Promise<void> => {
  try {
    const url = `${env.API_URL}/playbooks/${playbookSlug}/attachments/${attachmentId}/download`;
    const headers = await getAuthHeaders();

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Download failed: ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type');

    // If response is JSON, it's an S3 presigned URL
    if (contentType?.includes('application/json')) {
      const data: DownloadUrlResponse = await response.json();

      if (!data.download_url) {
        throw new Error('No download URL provided');
      }

      // Open presigned URL in new tab or trigger download
      window.open(data.download_url, '_blank');
    } else {
      // Direct file download (local storage)
      const blob = await response.blob();
      const contentDisposition = response.headers.get('content-disposition');
      let filename = 'attachment';

      // Try to extract filename from Content-Disposition header
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
        }
      }

      // Create blob URL and trigger download
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    }
  } catch (error) {
    console.error('Failed to download attachment:', error);
    throw error;
  }
};

/**
 * Download all attachments for a proposal (one-by-one via single-attachment download).
 */
export const useDownloadProposalAttachments = (playbookSlug: string) => {
  const downloadAll = async (proposalId: string) => {
    try {
      const endpoint = buildProposalEndpoint(playbookSlug, `${proposalId}/attachments`);
      const response = await fetchClient(endpoint);

      if (!response.ok) {
        throw new Error('Failed to fetch attachments');
      }

      const json: { data?: ProposalAttachment[]; items?: ProposalAttachment[] } = await response.json();
      const attachments = json.data ?? json.items ?? [];

      if (attachments.length === 0) {
        toast.info('This proposal has no attachments to download.');
        return;
      }

      for (let i = 0; i < attachments.length; i++) {
        const attachment = attachments[i];
        const name = attachment.file_name ?? attachment.filename ?? 'attachment';
        try {
          await downloadProposalAttachment(attachment.id, playbookSlug);
          if (i < attachments.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 300));
          }
        } catch (error) {
          console.error(`Failed to download ${name}:`, error);
          toast.error(`Failed to download ${name}`);
        }
      }

      toast.success(`Downloading ${attachments.length} attachment(s)`);
    } catch (error) {
      console.error('Failed to fetch attachments:', error);
      toast.error('Failed to fetch proposal attachments');
    }
  };

  return { downloadAll };
};


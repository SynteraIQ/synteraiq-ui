/**
 * Proposal Attachments API
 * 
 * Handles downloading proposal attachments via presigned URLs (S3) or direct download (local).
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { useToast } from '@synteraiq/design-system/components/ui/use-toast';

interface ProposalAttachment {
  id: string;
  filename: string;
  original_filename?: string;
  file_type: string;
  mime_type?: string;
  file_size: number;
  storage_path?: string;
  uploaded_at: string;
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
 * Fetch attachments for a proposal
 */
export const useProposalAttachments = (proposalId: string | undefined) => {
  return useQuery({
    queryKey: ['proposal-attachments', proposalId],
    queryFn: async () => {
      if (!proposalId) {
        throw new Error('Proposal ID is required');
      }

      const response = await fetchClient<{ items: ProposalAttachment[]; total: number }>(
        `/api/v1/finance/capex/proposals/${proposalId}/attachments`,
      );

      return response.items || [];
    },
    enabled: !!proposalId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Download a single attachment
 */
export const downloadProposalAttachment = async (
  attachmentId: string,
  playbookSlug: string,
): Promise<void> => {
  try {
    // Call the download endpoint
    const response = await fetch(
      `/api/v1/finance/capex/playbooks/${playbookSlug}/attachments/${attachmentId}/download`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      },
    );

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
 * Download all attachments for a proposal
 */
export const useDownloadProposalAttachments = (playbookSlug: string) => {
  const { toast } = useToast();

  const downloadAll = async (proposalId: string) => {
    try {
      // Fetch all attachments for this proposal
      const response = await fetchClient<{ items: ProposalAttachment[] }>(
        `/api/v1/finance/capex/proposals/${proposalId}/attachments`,
      );

      const attachments = response.items || [];

      if (attachments.length === 0) {
        toast({
          title: 'No attachments',
          description: 'This proposal has no attachments to download.',
          variant: 'default',
        });
        return;
      }

      // Download each attachment with a small delay to avoid overwhelming the browser
      for (let i = 0; i < attachments.length; i++) {
        const attachment = attachments[i];
        try {
          await downloadProposalAttachment(attachment.id, playbookSlug);

          // Small delay between downloads
          if (i < attachments.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 300));
          }
        } catch (error) {
          console.error(`Failed to download ${attachment.filename}:`, error);
          toast({
            title: 'Download failed',
            description: `Failed to download ${attachment.filename}`,
            variant: 'destructive',
          });
        }
      }

      toast({
        title: 'Downloads started',
        description: `Downloading ${attachments.length} attachment(s)`,
        variant: 'default',
      });
    } catch (error) {
      console.error('Failed to fetch attachments:', error);
      toast({
        title: 'Download failed',
        description: 'Failed to fetch proposal attachments',
        variant: 'destructive',
      });
    }
  };

  return { downloadAll };
};


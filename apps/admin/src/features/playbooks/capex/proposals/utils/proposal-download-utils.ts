import { env } from '@/src/features/platform/common/config/env';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';

/**
 * Download proposal attachments by proposal ID
 * @param proposalId - The proposal ID
 * @param _proposalName - Optional proposal name (unused currently)
 * @param playbookSlug - Playbook slug for routing (defaults to 'capex')
 */
export function downloadProposalAttachments(
  proposalId: string,
  _proposalName?: string,
  playbookSlug: string = 'capex'
): boolean {
  const token = authStorage.getAccessToken();
  if (!token) {
    console.error('No auth token found');
    return false;
  }

  // URL encode the token to handle special characters
  const encodedToken = encodeURIComponent(token);

  // Use playbook-based routing endpoint
  const downloadUrl = `${env.API_URL}/playbooks/${playbookSlug}/proposals/${proposalId}/attachments/download?token=${encodedToken}`;

  console.log('Download URL:', downloadUrl.replace(encodedToken, '<token>'));

  // Open download in new window
  try {
    window.open(downloadUrl, '_blank');
    return true;
  } catch (error) {
    console.error('Error opening download window:', error);
    return false;
  }
}


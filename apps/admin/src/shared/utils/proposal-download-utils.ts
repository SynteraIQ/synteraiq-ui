import { env } from '@/config/env';
import { authStorage } from '@/src/features/shared/auth/utils/auth-storage';

/**
 * Download proposal attachments by proposal ID
 */
export function downloadProposalAttachments(proposalId: string, _proposalName?: string): boolean {
  const token = authStorage.getAccessToken();
  if (!token) {
    console.error('No auth token found');
    return false;
  }
  
  // Create download URL with auth token
  const downloadUrl = `${env.API_URL}/finance/capex/proposals/${proposalId}/attachments/download?token=${token}`;
  
  // Open download in new window
  try {
    window.open(downloadUrl, '_blank');
    return true;
  } catch (error) {
    console.error('Error opening download window:', error);
    return false;
  }
}


import { env } from '@/config/env';
import { authStorage } from '@/src/features/auth/utils/auth-storage';
import { fetchClient } from '@/src/utils/api-client';

/**
 * Search for proposals by name and return matching proposals
 */
export async function searchProposalsByName(searchQuery: string) {
  try {
    const queryParams = new URLSearchParams({
      search: searchQuery,
      limit: '50'
    }).toString();
    
    const response = await fetchClient(`/finance/capex/proposals/search?${queryParams}`);
    
    if (!response.ok) {
      throw new Error('Failed to search proposals');
    }
    
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error searching proposals:', error);
    throw error;
  }
}

/**
 * Download proposal attachments by proposal ID
 */
export function downloadProposalAttachments(proposalId: string, proposalName?: string) {
  const token = authStorage.getAccessToken();
  if (!token) {
    console.error('No auth token found');
    return false;
  }
  
  // Create download URL with auth token
  const downloadUrl = `${env.API_URL}/finance/capex/proposals/${proposalId}/attachments/download?token=${token}`;
  
  // Open download in new window
  window.open(downloadUrl, '_blank');
  return true;
}

/**
 * Interactive proposal download action
 * Prompts user for proposal name, searches, and downloads attachments
 */
export async function interactiveProposalDownload() {
  try {
    // Prompt user for proposal name
    const searchQuery = prompt('Enter proposal name or proposal number to search for:');
    if (!searchQuery || searchQuery.trim() === '') {
      return { success: false, message: 'Search cancelled' };
    }

    // Search for proposals
    const proposals = await searchProposalsByName(searchQuery.trim());
    
    if (proposals.length === 0) {
      alert(`No proposals found matching "${searchQuery}"`);
      return { success: false, message: 'No proposals found' };
    }

    let selectedProposal;
    
    if (proposals.length === 1) {
      // Auto-select if only one proposal found
      selectedProposal = proposals[0];
    } else {
      // Let user choose from multiple matches
      const options = proposals.map((p: any, index: number) => 
        `${index + 1}. ${p.name} (${p.proposal_no || 'N/A'}) - ${p.status || 'Unknown'}`
      ).join('\n');
      
      const selection = prompt(
        `Multiple proposals found. Please select one:\n\n${options}\n\nEnter the number (1-${proposals.length}):`
      );
      
      const selectedIndex = parseInt(selection || '0') - 1;
      if (selectedIndex < 0 || selectedIndex >= proposals.length) {
        alert('Invalid selection');
        return { success: false, message: 'Invalid selection' };
      }
      
      selectedProposal = proposals[selectedIndex];
    }

    // Check if proposal has attachments
    const attachmentCount = selectedProposal.attachment_count || 0;
    if (attachmentCount === 0) {
      alert(`Proposal "${selectedProposal.name}" has no attachments to download.`);
      return { success: false, message: 'No attachments found' };
    }

    // Download attachments
    const downloaded = downloadProposalAttachments(selectedProposal.id, selectedProposal.name);
    
    if (downloaded) {
      return { 
        success: true, 
        message: `Downloading ${attachmentCount} attachment(s) for proposal "${selectedProposal.name}"`,
        proposal: selectedProposal
      };
    } else {
      return { success: false, message: 'Failed to initiate download' };
    }

  } catch (error) {
    console.error('Error in interactive proposal download:', error);
    alert('An error occurred while searching for proposals. Please try again.');
    return { success: false, message: 'Search error', error };
  }
}
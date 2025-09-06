import { env } from '@/config/env';
import { authStorage } from '@/src/features/auth/utils/auth-storage';
import { fetchClient } from '@/src/utils/api-client';
import { buildQueryParams } from '@/src/utils/pagination-utils';

/**
 * Search for proposals by name and return matching proposals
 */
export async function searchProposalsByName(searchQuery: string) {
  try {
    const queryParams = buildQueryParams({
      search: searchQuery,
      page_size: 50
    });
    
    const response = await fetchClient(`/finance/capex/proposals/search?${queryParams.toString()}`);
    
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
  console.log('downloadProposalAttachments called with:', { proposalId, proposalName });
  
  const token = authStorage.getAccessToken();
  if (!token) {
    console.error('No auth token found');
    alert('Authentication error: No auth token found. Please refresh the page and try again.');
    return false;
  }
  
  // Create download URL with auth token
  const downloadUrl = `${env.API_URL}/finance/capex/proposals/${proposalId}/attachments/download?token=${token}`;
  console.log('Opening download URL:', downloadUrl);
  
  // Open download in new window
  try {
    window.open(downloadUrl, '_blank');
    console.log('Download window opened successfully');
    return true;
  } catch (error) {
    console.error('Error opening download window:', error);
    alert('Error opening download window. Please check your browser settings.');
    return false;
  }
}

/**
 * Interactive proposal download action
 * Prompts user for proposal name, searches, and downloads attachments
 */
export async function interactiveProposalDownload() {
  try {
    console.log('Starting interactive proposal download...');
    
    // Prompt user for proposal name
    const searchQuery = prompt('Enter proposal name or proposal number to search for:');
    if (!searchQuery || searchQuery.trim() === '') {
      console.log('User cancelled search');
      return { success: false, message: 'Search cancelled' };
    }

    console.log('Searching for proposals with query:', searchQuery);
    
    // Search for proposals
    const proposals = await searchProposalsByName(searchQuery.trim());
    console.log('Search results:', proposals);
    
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
    console.log('Selected proposal:', selectedProposal);
    console.log('Attachment count:', attachmentCount);
    
    if (attachmentCount === 0) {
      alert(`Proposal "${selectedProposal.name}" has no attachments to download.`);
      return { success: false, message: 'No attachments found' };
    }

    // Download attachments
    console.log('Attempting to download attachments for proposal:', selectedProposal.id);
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
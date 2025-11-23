'use client';

import React, { useState } from 'react';
import { Button, Card, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Badge } from '@synteraiq/design-system';
import { Download, Loader2, Archive, FileText, Paperclip } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useFetchCapexProposals } from '@/src/features/playbooks/capex/proposals/api/useFetchCapexProposals';
import { downloadProposalAttachments } from '@/src/features/playbooks/capex/proposals/utils/proposal-download-utils';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';

interface ProposalAttachmentsDownloaderProps {
  onDownload?: (proposalId: string, proposalName: string) => void;
}

export function ProposalAttachmentsDownloader({ onDownload }: ProposalAttachmentsDownloaderProps) {
  const currencySymbol = useCurrencySymbol();
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const [selectedProposalId, setSelectedProposalId] = useState<string>('');
  const [isDownloading, setIsDownloading] = useState(false);

  // Fetch proposals for dropdown
  const { data: proposalsResponse, isLoading } = useFetchCapexProposals({
    page: 1,
    page_size: 100
  });

  const proposals = proposalsResponse?.items || [];

  const handleDownload = async () => {
    setIsDownloading(true);

    try {
      const proposal = proposals.find(p => p.id === selectedProposalId);
      if (proposal) {
        // Check if proposal has attachments
        const attachmentCount = proposal.attachment_count || 0;
        if (attachmentCount === 0) {
          // Don't download if no attachments, but don't show alert
          console.warn('No attachments to download for proposal:', proposal.name);
          return;
        }

        // Download attachments directly with playbookSlug
        const downloaded = downloadProposalAttachments(selectedProposalId, proposal.name, playbookSlug);
        
        if (downloaded) {
          // Callback if provided
          if (onDownload) {
            onDownload(selectedProposalId, proposal.name);
          }
        }
      }
    } catch (error) {
      console.error('Error downloading attachments:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const canDownload = selectedProposalId !== '';
  const selectedProposal = proposals.find(p => p.id === selectedProposalId);

  return (
    <Card className="p-4 space-y-4 max-w-md">
      <div className="flex items-center gap-2">
        <Archive className="w-5 h-5 text-primary" />
        <h3 className="text-sm font-semibold">Download Proposal Attachments</h3>
      </div>
      
      <div className="space-y-3">
        {/* Proposal Selection */}
        <div className="space-y-2">
          <Label className="text-sm">Select proposal to get attachments</Label>
          <Select 
            value={selectedProposalId}
            onValueChange={setSelectedProposalId}
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder={isLoading ? "Loading proposals..." : "Choose a proposal"} />
            </SelectTrigger>
            <SelectContent>
              {proposals.map((proposal) => (
                <SelectItem key={proposal.id} value={proposal.id}>
                  <div className="flex flex-col items-start">
                    <span className="font-medium">{proposal.name}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">
                        {currencySymbol}{proposal.amount?.toLocaleString('en-IN')}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {proposal.status}
                      </Badge>
                      {proposal.attachment_count > 0 && (
                        <div className="flex items-center gap-1">
                          <Paperclip className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {proposal.attachment_count} {proposal.attachment_count === 1 ? 'file' : 'files'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Selected Proposal Info */}
        {selectedProposal && (
          <div className="bg-muted/50 p-3 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">{selectedProposal.name}</span>
            </div>
            <div className="text-xs text-muted-foreground">
              All attachments will be downloaded as a single ZIP file containing all proposal documents.
            </div>
          </div>
        )}
      </div>

      <Button
        size="sm"
        onClick={handleDownload}
        disabled={!canDownload || isDownloading}
        className="w-full"
      >
        {isDownloading ? (
          <>
            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            Preparing ZIP file...
          </>
        ) : (
          <>
            <Archive className="w-4 h-4 mr-1" />
            Download All Attachments
          </>
        )}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        All proposal attachments will be packaged as a ZIP file
      </p>
    </Card>
  );
}
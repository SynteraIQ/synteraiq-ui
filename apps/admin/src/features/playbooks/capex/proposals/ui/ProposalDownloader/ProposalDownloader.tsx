'use client';

import React, { useState } from 'react';
import { Button, Card, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label } from '@synteraiq/design-system';
import { Download, Loader2, FileText, FileImage } from 'lucide-react';
import { useFetchCapexProposals } from '@/src/features/playbooks/capex/proposals/api/useFetchCapexProposals';
import { useChat } from '@synteraiq/design-system';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';

interface ProposalDownloaderProps {
  onDownload?: (proposalId: string, proposalName: string, format: string) => void;
}

export function ProposalDownloader({ onDownload }: ProposalDownloaderProps) {
  const currencySymbol = useCurrencySymbol();
  const [selectedProposalId, setSelectedProposalId] = useState<string>('');
  const [selectedFormat, setSelectedFormat] = useState<string>('pdf');
  const [isDownloading, setIsDownloading] = useState(false);

  // Fetch proposals for dropdown
  const { data: proposalsResponse, isLoading } = useFetchCapexProposals({
    page: 1,
    page_size: 100
  });

  const proposals = proposalsResponse?.items || [];
  const { sendMessage } = useChat();

  const formats = [
    { value: 'pdf', label: 'PDF Document', icon: FileText, description: 'Best for viewing and sharing' },
    { value: 'docx', label: 'Word Document', icon: FileText, description: 'Best for editing' },
    { value: 'html', label: 'Web Page', icon: FileImage, description: 'Best for embedding' }
  ];

  const handleDownload = async () => {
    setIsDownloading(true);
    
    try {
      const proposal = proposals.find(p => p.id === selectedProposalId);
      if (proposal) {
        // Send to backend with proposal and format information
        const prompt = `Download proposal details: ${proposal.name}, Format: ${selectedFormat.toUpperCase()}, Amount: ${currencySymbol}${proposal.amount?.toLocaleString('en-IN')}, Status: ${proposal.status_display || proposal.status}`;
        await sendMessage(prompt);
        
        // Callback if provided
        if (onDownload) {
          onDownload(selectedProposalId, proposal.name, selectedFormat);
        }
      }
    } catch (error) {
      console.error('Error downloading proposal:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const canDownload = selectedProposalId !== '' && selectedFormat !== '';
  const selectedFormatInfo = formats.find(f => f.value === selectedFormat);

  return (
    <Card className="p-4 space-y-4 max-w-md">
      <div className="flex items-center gap-2">
        <Download className="w-5 h-5 text-primary" />
        <h3 className="text-sm font-semibold">Download Proposal Details</h3>
      </div>
      
      <div className="space-y-3">
        {/* Proposal Selection */}
        <div className="space-y-2">
          <Label className="text-sm">Select proposal to download</Label>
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
                    <span className="text-xs text-muted-foreground">
                      {currencySymbol}{proposal.amount?.toLocaleString('en-IN')} • {proposal.status_display || proposal.status}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Format Selection */}
        <div className="space-y-2">
          <Label className="text-sm">Download format</Label>
          <Select 
            value={selectedFormat}
            onValueChange={setSelectedFormat}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {formats.map((format) => (
                <SelectItem key={format.value} value={format.value}>
                  <div className="flex items-center gap-2">
                    <format.icon className="w-4 h-4" />
                    <div className="flex flex-col items-start">
                      <span className="font-medium">{format.label}</span>
                      <span className="text-xs text-muted-foreground">{format.description}</span>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedFormatInfo && (
            <p className="text-xs text-muted-foreground">
              {selectedFormatInfo.description}
            </p>
          )}
        </div>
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
            Preparing {selectedFormat.toUpperCase()}...
          </>
        ) : (
          <>
            <Download className="w-4 h-4 mr-1" />
            Download as {selectedFormat.toUpperCase()}
          </>
        )}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        Download complete proposal details in your preferred format
      </p>
    </Card>
  );
}
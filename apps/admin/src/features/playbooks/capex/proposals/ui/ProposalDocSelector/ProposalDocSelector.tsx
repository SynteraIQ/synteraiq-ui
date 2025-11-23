'use client';

import React, { useState } from 'react';
import { Button, Card, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label } from '@synteraiq/design-system';
import { FileText, Loader2, ArrowRight } from 'lucide-react';
import { useFetchCapexProposals } from '@/src/features/playbooks/capex/proposals/api/useFetchCapexProposals';
import { useChat } from '@synteraiq/design-system';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';

interface ProposalDocSelectorProps {
  onProposalSelect?: (proposalId: string, proposalName: string) => void;
}

export function ProposalDocSelector({ onProposalSelect }: ProposalDocSelectorProps) {
  const currencySymbol = useCurrencySymbol();
  const [selectedProposalId, setSelectedProposalId] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Fetch proposals for dropdown
  const { data: proposalsResponse, isLoading } = useFetchCapexProposals({
    page: 1,
    page_size: 100
  });

  const proposals = proposalsResponse?.items || [];
  const { sendMessage } = useChat();

  const handleGenerateDocument = async () => {
    setIsGenerating(true);
    
    try {
      const proposal = proposals.find(p => p.id === selectedProposalId);
      if (proposal) {
        // Send to backend with proposal information
        const prompt = `Generate proposal document for: ${proposal.name}, Amount: ${currencySymbol}${proposal.amount?.toLocaleString('en-IN')}, Status: ${proposal.status_display || proposal.status}`;
        await sendMessage(prompt);
        
        // Callback if provided
        if (onProposalSelect) {
          onProposalSelect(selectedProposalId, proposal.name);
        }
      }
    } catch (error) {
      console.error('Error generating proposal document:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const canGenerate = selectedProposalId !== '';

  return (
    <Card className="p-4 space-y-4 max-w-md">
      <div className="flex items-center gap-2">
        <FileText className="w-5 h-5 text-primary" />
        <h3 className="text-sm font-semibold">Download Proposal Document</h3>
      </div>
      
      <div className="space-y-3">
        <div className="space-y-2">
          <Label className="text-sm">Select a proposal to download</Label>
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
      </div>

      <Button
        size="sm"
        onClick={handleGenerateDocument}
        disabled={!canGenerate || isGenerating}
        className="w-full"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            Generating Document...
          </>
        ) : (
          <>
            Generate Document
            <ArrowRight className="w-4 h-4 ml-1" />
          </>
        )}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        Generate a formatted proposal document ready for presentation
      </p>
    </Card>
  );
}
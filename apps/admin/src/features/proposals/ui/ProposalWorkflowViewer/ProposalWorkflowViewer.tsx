'use client';

import React, { useState, useEffect } from 'react';
import { Button, Card, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, WorkflowStatus, useChat, Badge } from '@synteraiq/design-system';
import { TrendingUp, Loader2, GitBranch, FileText, Calendar, IndianRupee } from 'lucide-react';
import { useFetchCapexProposals } from '@/src/features/proposals/api/useFetchCapexProposals';
import { useFetchProposalWorkflow } from '@/src/features/proposals/api/useFetchProposalWorkflow';

interface ProposalWorkflowViewerProps {
  onViewWorkflow?: (proposalId: string, proposalName: string) => void;
  initialProposalName?: string;
  conversationalMode?: boolean;
  askMode?: boolean;
}

export function ProposalWorkflowViewer({ onViewWorkflow, initialProposalName, conversationalMode = false, askMode = false }: ProposalWorkflowViewerProps) {
  const [selectedProposalId, setSelectedProposalId] = useState<string>('');
  const [showWorkflow, setShowWorkflow] = useState(conversationalMode);
  
  // Fetch proposals for dropdown
  const { data: proposalsResponse, isLoading: isFetchingProposals } = useFetchCapexProposals({
    page: 1,
    page_size: 100
  });
  
  const proposals = proposalsResponse?.items || [];
  
  // Auto-select proposal in conversational mode
  useEffect(() => {
    if (conversationalMode && initialProposalName && proposals.length > 0 && !selectedProposalId) {
      const matchedProposal = proposals.find(p => 
        p.name.toLowerCase().includes(initialProposalName.toLowerCase()) ||
        initialProposalName.toLowerCase().includes(p.name.toLowerCase())
      );
      if (matchedProposal) {
        setSelectedProposalId(matchedProposal.id);
      }
    }
  }, [conversationalMode, initialProposalName, proposals, selectedProposalId]);
  
  // Get the selected proposal to access workflow_run_id
  const selectedProposal = proposals.find(p => p.id === selectedProposalId);
  
  // Fetch workflow data for selected proposal using workflow_run_id
  const { data: workflowData, isLoading: isLoadingWorkflow, error: workflowError } = useFetchProposalWorkflow(
    selectedProposal?.workflow_run_id,
    !!selectedProposal?.workflow_run_id && showWorkflow
  );

  const handleViewWorkflow = () => {
    const proposal = proposals.find(p => p.id === selectedProposalId);
    if (proposal) {
      setShowWorkflow(true);
      
      // Callback if provided
      if (onViewWorkflow) {
        onViewWorkflow(selectedProposalId, proposal.name);
      }
    }
  };

  // Transform workflow data to match WorkflowStatus component format
  const workflowSteps = workflowData?.steps.map(step => ({
    id: step.id || step.step_id,
    name: step.step_name,
    status: step.status === 'completed' ? 'completed' as const : 
            step.status === 'running' ? 'current' as const :
            step.status === 'failed' ? 'rejected' as const :
            step.status === 'skipped' ? 'cancelled' as const :
            'pending' as const,
    date: step.completed_at_display || (step.completed_at ? new Date(step.completed_at).toLocaleDateString('en-IN') : undefined),
    approver: step.completed_by_name || step.assigned_to_name || step.assigned_to || undefined,
    comments: undefined // No error message field in the new API format
  })) || [];

  const canView = selectedProposalId !== '';

  // In ask mode, show available proposals inline
  if (askMode) {
    if (isFetchingProposals) {
      return (
        <div className="flex items-center py-2">
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Loading available proposals...
        </div>
      );
    }

    if (proposals.length === 0) {
      return (
        <div className="text-muted-foreground text-sm py-2">
          No proposals found.
        </div>
      );
    }

    // Group proposals by status for better organization
    const activeProposals = proposals.filter(p => 
      p.status !== 'draft' && p.status !== 'cancelled' && p.status !== 'rejected'
    );
    
    const { sendMessage } = useChat();
    
    const handleProposalClick = async (proposal: any) => {
      const message = `approval status for ${proposal.name}`;
      await sendMessage(message);
    };

    const getStatusColor = (status: string) => {
      const statusLower = status.toLowerCase();
      if (statusLower.includes('approved') || statusLower.includes('completed')) {
        return 'bg-green-50 text-green-700 border-green-200';
      } else if (statusLower.includes('pending') || statusLower.includes('review') || statusLower.includes('progress')) {
        return 'bg-blue-50 text-blue-700 border-blue-200';
      } else if (statusLower.includes('rejected')) {
        return 'bg-red-50 text-red-700 border-red-200';
      }
      return 'bg-gray-50 text-gray-700 border-gray-200';
    };
    
    return (
      <div className="space-y-3">
        <div className="grid gap-2">
          {activeProposals.slice(0, 6).map((proposal) => (
            <div 
              key={proposal.id} 
              className="p-3 cursor-pointer hover:bg-blue-50 transition-all duration-200 rounded-lg border border-transparent hover:border-blue-200 hover:shadow-sm group"
              onClick={() => handleProposalClick(proposal)}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                  <FileText className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-medium text-blue-600 group-hover:text-blue-700 transition-colors line-clamp-1">
                      {proposal.name}
                    </h4>
                    <Badge 
                      className={`text-xs px-2 py-1 border ${getStatusColor(proposal.status)}`}
                      variant="outline"
                    >
                      {proposal.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    {proposal.amount && (
                      <div className="flex items-center gap-1">
                        <IndianRupee className="w-3 h-3" />
                        <span>{proposal.amount?.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    {proposal.submitted_at && (
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(proposal.submitted_at).toLocaleDateString('en-IN', { 
                          month: 'short', 
                          day: 'numeric' 
                        })}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {activeProposals.length > 6 && (
            <div className="text-xs text-muted-foreground text-center py-2 border-t">
              ...and {activeProposals.length - 6} more proposals available
            </div>
          )}
        </div>
      </div>
    );
  }

  // In conversational mode, show different content
  if (conversationalMode) {
    if (!selectedProposal) {
      return (
        <div className="p-4 text-center">
          {isFetchingProposals ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Searching for proposal...
            </div>
          ) : (
            <div className="text-amber-600">
              Could not find a proposal matching "{initialProposalName}". Please check the proposal name and try again.
            </div>
          )}
        </div>
      );
    }

    // Show workflow status directly
    return (
      <div className="space-y-3">
        {/* Loading state */}
        {isLoadingWorkflow && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Loading approval details...
          </div>
        )}

        {/* Error state */}
        {workflowError && (
          <div className="text-center py-4 text-amber-600">
            {workflowError.message}
          </div>
        )}

        {/* Workflow Status */}
        {workflowData && selectedProposal && (
          <WorkflowStatus
            proposalName={selectedProposal.name}
            currentStatus={selectedProposal.status}
            steps={workflowSteps}
          />
        )}
      </div>
    );
  }

  // Standard mode - show selection UI
  return (
    <div className="space-y-4">
      {!showWorkflow ? (
        <Card className="p-4 space-y-4 max-w-md">
          <div className="flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-primary" />
            <h3 className="text-sm font-semibold">View Approval Status</h3>
          </div>
          
          <div className="space-y-3">
            {/* Proposal Selection */}
            <div className="space-y-2">
              <Label className="text-sm">Select proposal to view approval status</Label>
              <Select 
                value={selectedProposalId}
                onValueChange={setSelectedProposalId}
                disabled={isFetchingProposals}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isFetchingProposals ? "Loading proposals..." : "Choose a proposal"} />
                </SelectTrigger>
                <SelectContent>
                  {proposals.map((proposal) => (
                    <SelectItem key={proposal.id} value={proposal.id}>
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{proposal.name}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">
                            ₹{proposal.amount?.toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs px-2 py-0.5 bg-secondary rounded">
                            {proposal.status}
                          </span>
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
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">{selectedProposal.name}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Current Status: <span className="font-medium">{selectedProposal.status}</span>
                  <br />
                  View detailed approval progress with approver history and next steps.
                </div>
              </div>
            )}
          </div>

          <Button
            size="sm"
            onClick={handleViewWorkflow}
            disabled={!canView}
            className="w-full"
          >
            <GitBranch className="w-4 h-4 mr-1" />
            View Approval Status
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            See approval progress and approval steps in detail
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {/* Back button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowWorkflow(false)}
            className="mb-2"
          >
            ← Back to Selection
          </Button>

          {/* Loading state */}
          {isLoadingWorkflow && (
            <Card className="p-4">
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Loading approval details...
              </div>
            </Card>
          )}

          {/* Error state */}
          {workflowError && (
            <Card className="p-4">
              <div className="text-center py-4 text-amber-600">
                {workflowError.message}
              </div>
            </Card>
          )}

          {/* Workflow Status */}
          {workflowData && selectedProposal && (
            <WorkflowStatus
              proposalName={selectedProposal.name}
              currentStatus={selectedProposal.status}
              steps={workflowSteps}
            />
          )}
        </div>
      )}
    </div>
  );
}
import React from 'react';
import { Check, Clock, Circle, FileText, Download, Share2, Calendar } from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import type { ProposalWithWorkflow } from '../types';

interface ProposalDetailsPanelProps {
  proposal: ProposalWithWorkflow | null;
  onSubmit?: (proposalId: string) => void;
}

export function ProposalDetailsPanel({ proposal, onSubmit }: ProposalDetailsPanelProps) {
  if (!proposal) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select a proposal from the list to view details</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-semibold text-sm">{proposal.proposal_no || proposal.id}</h3>
            <p className="text-xs text-muted-foreground">{proposal.name}</p>
          </div>
          <span className={`px-2 py-1 text-xs rounded-full font-medium ${
            proposal.status === 'draft' ? 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400' :
            proposal.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
            proposal.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
            proposal.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
            'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
          }`}>
            {proposal.status}
          </span>
        </div>
        
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-muted-foreground">Amount</span>
            <p className="font-semibold text-sm text-primary mt-0.5">{proposal.amount}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Department</span>
            <p className="font-medium text-sm mt-0.5">{proposal.department || 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-2 border-b bg-muted/30">
        <div className="flex gap-2">
          {proposal.status === 'draft' && (
            <Button 
              size="sm" 
              variant="default" 
              className="text-xs h-7"
              onClick={() => {
                // This will be handled by parent component
                if (onSubmit) {
                  onSubmit(proposal.id);
                }
              }}
            >
              Submit for Approval
            </Button>
          )}
          <Button size="sm" variant="ghost" className="text-xs h-7">
            <Download className="h-3 w-3 mr-1" />
            Download
          </Button>
          <Button size="sm" variant="ghost" className="text-xs h-7">
            <Share2 className="h-3 w-3 mr-1" />
            Share
          </Button>
        </div>
      </div>

      {/* Workflow Progress */}
      <div className="flex-1 overflow-y-auto p-4">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Approval Workflow
        </h4>
        
        <div className="space-y-4">
          {(proposal.steps_completed || []).map((step, idx) => (
            <div key={idx} className="relative">
              {/* Connection line */}
              {idx < (proposal.steps_completed || []).length - 1 && (
                <div className={`absolute left-3 top-8 w-0.5 h-8 ${
                  step.status === 'completed' ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                }`} />
              )}
              
              <div className="flex gap-3">
                {/* Status icon */}
                <div className={`relative flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                  step.status === 'completed' ? 'bg-green-500' :
                  step.status === 'in_progress' ? 'bg-blue-500' :
                  'bg-gray-300 dark:bg-gray-600'
                }`}>
                  {step.status === 'completed' ? (
                    <Check className="h-3 w-3 text-white" />
                  ) : step.status === 'in_progress' ? (
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  ) : (
                    <Circle className="h-3 w-3 text-white" />
                  )}
                  {step.status === 'in_progress' && (
                    <div className="absolute inset-0 rounded-full bg-blue-500 animate-ping opacity-30" />
                  )}
                </div>
                
                {/* Step details */}
                <div className="flex-1 pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium">{step.step}</p>
                      {step.approver && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Assigned to: {step.approver}
                        </p>
                      )}
                    </div>
                    {step.timestamp && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {step.timestamp}
                      </span>
                    )}
                  </div>
                  {step.comments && (
                    <p className="text-xs text-muted-foreground mt-1 italic">
                      "{step.comments}"
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Additional Details */}
        {(proposal.description || proposal.justification) && (
          <div className="mt-6 pt-4 border-t">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Proposal Details
            </h4>
            
            {proposal.description && (
              <div className="mb-3">
                <p className="text-xs font-medium text-muted-foreground mb-1">Description</p>
                <p className="text-xs">{proposal.description}</p>
              </div>
            )}
            
            {proposal.justification && (
              <div className="mb-3">
                <p className="text-xs font-medium text-muted-foreground mb-1">Business Justification</p>
                <p className="text-xs">{proposal.justification}</p>
              </div>
            )}
            
            {proposal.roi_analysis && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">ROI Analysis</p>
                <p className="text-xs">{proposal.roi_analysis}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t bg-muted/30">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            Submitted {proposal.submitted_date || 'Recently'}
          </span>
          <span>ID: {proposal.id}</span>
        </div>
      </div>
    </div>
  );
}
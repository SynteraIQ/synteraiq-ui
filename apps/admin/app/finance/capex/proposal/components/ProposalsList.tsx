import React, { useState } from 'react';
import { Card, Input, Button } from '@synteraiq/design-system';
import { Check } from 'lucide-react';

interface Proposal {
  id: string;
  proposal_no: string;
  name: string;
  amount: string;
  status: string;
  submitted_date: string;
  department?: string;
}

interface ProposalWithSteps {
  id: string;
  proposal_no: string;
  name: string;
  amount: string;
  status: string;
  submitted_date?: string;
  department?: string;
  steps_completed: Array<{
    step: string;
    status: 'completed' | 'pending' | 'in_progress';
    timestamp?: string;
  }>;
}

interface ProposalsListProps {
  proposals: Proposal[];
  searchable?: boolean;
  onProposalClick: (id: string) => void;
}

export function ProposalsList({ proposals, searchable = true, onProposalClick }: ProposalsListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredProposals = proposals.filter(p => 
    p.proposal_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.department?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Card className="p-4 bg-card/95 backdrop-blur-sm">
      {searchable && (
        <div className="mb-3">
          <Input
            type="text"
            placeholder="Search proposals..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-xs h-8"
          />
        </div>
      )}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredProposals.map((proposal) => (
          <div
            key={proposal.id}
            onClick={() => onProposalClick(proposal.id)}
            className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-muted/50 cursor-pointer transition-all group"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium">{proposal.proposal_no}</span>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    proposal.status === 'submitted' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                    proposal.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                    proposal.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                    'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    {proposal.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{proposal.name}</p>
                {proposal.department && (
                  <p className="text-xs text-muted-foreground mt-0.5">{proposal.department}</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{proposal.amount}</p>
                <p className="text-xs text-muted-foreground">{proposal.submitted_date}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

interface ProposalDetailProps {
  proposal: ProposalWithSteps;
  onBack: () => void;
}

export function ProposalDetail({ proposal, onBack }: ProposalDetailProps) {
  return (
    <Card className="p-4 bg-card/95 backdrop-blur-sm">
      <div className="mb-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="text-sm font-medium">{proposal.proposal_no}</h3>
            <p className="text-xs text-muted-foreground">{proposal.name}</p>
          </div>
          <span className={`px-2 py-1 text-xs rounded-full ${
            proposal.status === 'submitted' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
            proposal.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
            'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
          }`}>
            {proposal.status}
          </span>
        </div>
        <p className="text-sm font-medium text-primary">{proposal.amount}</p>
      </div>
      
      <div className="space-y-3">
        <p className="text-xs font-medium text-muted-foreground">Workflow Progress</p>
        {proposal.steps_completed.map((step, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
              step.status === 'completed' ? 'bg-green-500' :
              step.status === 'in_progress' ? 'bg-blue-500' :
              'bg-gray-300 dark:bg-gray-600'
            }`}>
              {step.status === 'completed' ? (
                <Check className="h-3 w-3 text-white" />
              ) : step.status === 'in_progress' ? (
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              ) : (
                <div className="w-2 h-2 bg-white rounded-full" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium">{step.step}</p>
              {step.timestamp && (
                <p className="text-xs text-muted-foreground">{step.timestamp}</p>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 pt-3 border-t">
        <Button
          size="sm"
          variant="outline"
          onClick={onBack}
          className="text-xs w-full"
        >
          Back to List
        </Button>
      </div>
    </Card>
  );
}
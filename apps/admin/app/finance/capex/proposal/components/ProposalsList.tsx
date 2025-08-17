import React, { useState } from 'react';
import { Card, Input, Button } from '@synteraiq/design-system';
import { 
  Check, 
  ChevronRight, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  FileText,
  Send
} from 'lucide-react';

interface Proposal {
  id: string;
  proposal_no: string;
  name: string;
  amount: string;
  status: string;
  submitted_date: string;
  department?: string;
  requester?: string;
  progress?: number;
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
  onSubmitDraft?: (id: string) => void;
  selectedProposalId?: string;
}

export function ProposalsList({ proposals, searchable = true, onProposalClick, onSubmitDraft, selectedProposalId }: ProposalsListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  const filteredProposals = proposals.filter(p => {
    const matchesSearch = !searchQuery || 
      p.proposal_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.requester?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'submitted': return <Clock className="h-3.5 w-3.5" />;
      case 'approved': return <CheckCircle className="h-3.5 w-3.5" />;
      case 'pending': return <AlertCircle className="h-3.5 w-3.5" />;
      case 'draft': return <FileText className="h-3.5 w-3.5" />;
      default: return <FileText className="h-3.5 w-3.5" />;
    }
  };

  return (
    <Card className="p-4 bg-card border-border/50">
      {/* Header with title and filters */}
      <div className="mb-3 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">All CapEx Proposals</h3>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={statusFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('all')}
              className="text-xs h-7"
            >
              All ({proposals.length})
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'draft' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('draft')}
              className="text-xs h-7"
            >
              Draft ({proposals.filter(p => p.status === 'draft').length})
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'submitted' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('submitted')}
              className="text-xs h-7"
            >
              Submitted ({proposals.filter(p => p.status === 'submitted').length})
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'pending' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('pending')}
              className="text-xs h-7"
            >
              Pending ({proposals.filter(p => p.status === 'pending').length})
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'approved' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('approved')}
              className="text-xs h-7"
            >
              Approved ({proposals.filter(p => p.status === 'approved').length})
            </Button>
          </div>
        </div>
        
        {searchable && (
          <div className="relative">
            <Input
              type="text"
              placeholder="Search proposals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs h-8 pl-3 pr-8 border-border/50 focus:border-primary/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
              >
                ✕
              </button>
            )}
          </div>
        )}
      </div>
      
      {/* Column Headers */}
      <div className="px-3 py-2 border-b border-border/50 mb-2">
        <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
          <span className="w-24 flex-shrink-0">Proposal ID</span>
          <span className="w-36 flex-shrink-0">Project Name</span>
          <span className="w-28 flex-shrink-0">Requester</span>
          <span className="w-24 flex-shrink-0 text-center">Department</span>
          <span className="w-20 flex-shrink-0 text-right">Amount</span>
          <span className="w-20 flex-shrink-0 text-center">Progress</span>
          <span className="w-24 flex-shrink-0 text-center">Status</span>
          <span className="w-20 flex-shrink-0 text-right">Date</span>
          <span className="w-4 flex-shrink-0"></span>
        </div>
      </div>
      
      <div className="space-y-1 max-h-[400px] overflow-y-auto">
        {filteredProposals.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No proposals found</p>
          </div>
        ) : (
          filteredProposals.map((proposal) => (
            <div
              key={proposal.id}
              onClick={() => onProposalClick(proposal.id)}
              onMouseEnter={() => setHoveredId(proposal.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`
                group cursor-pointer rounded-lg border transition-all relative
                ${selectedProposalId === proposal.id 
                  ? 'border-primary bg-primary/10 shadow-md' 
                  : hoveredId === proposal.id 
                    ? 'border-primary/30 bg-muted/50' 
                    : 'border-border hover:bg-muted/30'
                }
              `}
            >
              <div className="px-3 py-2.5">
                <div className="flex items-center gap-3">
                  {/* Fixed width columns for alignment */}
                  <span className="text-xs font-medium text-muted-foreground w-24 flex-shrink-0 truncate">
                    {proposal.proposal_no}
                  </span>
                  
                  <div className="w-36 flex-shrink-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {proposal.name}
                    </p>
                  </div>
                  
                  <span className="text-xs text-foreground w-28 flex-shrink-0 truncate">
                    {proposal.requester || 'Unknown'}
                  </span>
                  
                  <span className="text-xs text-muted-foreground w-24 flex-shrink-0 text-center truncate">
                    {proposal.department || '-'}
                  </span>
                  
                  <span className="text-sm font-semibold text-foreground w-20 flex-shrink-0 text-right">
                    {proposal.amount}
                  </span>
                  
                  {/* Progress indicator */}
                  <div className="w-20 flex-shrink-0 flex items-center justify-center">
                    {proposal.progress !== undefined ? (
                      <div className="flex items-center gap-1.5 w-full">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all ${
                              proposal.progress >= 75 ? 'bg-green-500' :
                              proposal.progress >= 50 ? 'bg-yellow-500' :
                              proposal.progress >= 25 ? 'bg-blue-500' :
                              'bg-gray-400'
                            }`}
                            style={{ width: `${proposal.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{proposal.progress}%</span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">-</span>
                    )}
                  </div>
                  
                  <div className="w-24 flex-shrink-0 flex items-center justify-center">
                    <div className={`
                      flex items-center gap-1 px-2 py-0.5 rounded-full text-xs
                      ${proposal.status === 'submitted' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                        proposal.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        proposal.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                        proposal.status === 'draft' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                        'bg-gray-100 text-gray-700'
                      }
                    `}>
                      {getStatusIcon(proposal.status)}
                      <span className="capitalize">{proposal.status}</span>
                      {proposal.status === 'draft' && onSubmitDraft && (
                        <Send className="h-3 w-3 ml-0.5 opacity-60" />
                      )}
                    </div>
                  </div>
                  
                  <span className="text-xs text-muted-foreground w-20 flex-shrink-0 text-right">
                    {proposal.submitted_date}
                  </span>
                  
                  <ChevronRight className={`
                    h-4 w-4 w-4 flex-shrink-0 transition-all
                    ${hoveredId === proposal.id 
                      ? 'text-primary' 
                      : 'text-muted-foreground/50'
                    }
                  `} />
                </div>
              </div>
              
              {/* Submit button for draft proposals - overlay on hover */}
              {proposal.status === 'draft' && onSubmitDraft && hoveredId === proposal.id && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Button
                    size="sm"
                    variant="default"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSubmitDraft(proposal.id);
                    }}
                    className="h-7 text-xs px-3 shadow-sm"
                  >
                    <Send className="h-3 w-3 mr-1" />
                    Submit for Approval
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
      
      {/* Summary footer */}
      {filteredProposals.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border/50 flex justify-between items-center text-xs text-muted-foreground">
          <span>{filteredProposals.length} proposal{filteredProposals.length !== 1 ? 's' : ''}</span>
          <div className="flex gap-3">
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-gray-500 rounded-full" />
              {filteredProposals.filter(p => p.status === 'draft').length} Draft
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              {filteredProposals.filter(p => p.status === 'submitted').length} Submitted
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full" />
              {filteredProposals.filter(p => p.status === 'pending').length} Pending
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              {filteredProposals.filter(p => p.status === 'approved').length} Approved
            </span>
            <span className="text-purple-600 font-medium">
              Total: ₹{filteredProposals.reduce((sum, p) => {
                const amount = parseFloat(p.amount.replace(/[₹L,Cr]/g, '')) || 0;
                return sum + amount;
              }, 0).toFixed(1)}L
            </span>
          </div>
        </div>
      )}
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
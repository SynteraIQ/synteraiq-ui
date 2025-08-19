import React, { useState } from 'react';
import { Card, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import {
  Check,
  ChevronRight,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Send,
  Search
} from 'lucide-react';
import { GetProposalsItem } from '@/types/capex/get-capex';
import { useProposalFilters } from './useProposalFilters';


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
  proposals: GetProposalsItem[];
  searchable?: boolean;
  onProposalClick: (proposal: GetProposalsItem) => void;
  onSubmitDraft?: (id: string) => void;
  selectedProposalId?: string;
}

export function ProposalsList({ proposals, searchable = true, onProposalClick, onSubmitDraft, selectedProposalId }: ProposalsListProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    departmentFilter,
    setDepartmentFilter,
    timeRangeFilter,
    setTimeRangeFilter,
    departments,
    filteredProposals,
    totalAmount
  } = useProposalFilters(proposals);

  const getStatusIcon = (status: string) => {
    switch (status) {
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
      <div className="flex gap-2 justify-between items-center mb-3">
        <div className="w-full">
          {searchable && (
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search proposals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-xs h-7 pl-7 pr-8"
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
        <div className="flex gap-2">
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="text-xs h-7 w-[140px]">
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">All Departments</SelectItem>
              {departments.map(dept => (
                <SelectItem key={dept} value={dept || ''} className="text-xs">{dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
            <SelectTrigger className="text-xs h-7 w-[110px]">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">All Status</SelectItem>
              <SelectItem value="draft" className="text-xs">Draft</SelectItem>
              <SelectItem value="pending" className="text-xs">Pending</SelectItem>
              <SelectItem value="submitted" className="text-xs">Submitted</SelectItem>
              <SelectItem value="approved" className="text-xs">Approved</SelectItem>
            </SelectContent>
          </Select>

          <Select value={timeRangeFilter} onValueChange={(value) => setTimeRangeFilter(value as any)}>
            <SelectTrigger className="text-xs h-7 w-[120px]">
              <SelectValue placeholder="Last 30 days" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last30" className="text-xs">Last 30 days</SelectItem>
              <SelectItem value="last7" className="text-xs">Last 7 days</SelectItem>
              <SelectItem value="quarter" className="text-xs">Last quarter</SelectItem>
              <SelectItem value="all" className="text-xs">All time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Column Headers */}
      <div className="grid grid-cols-12 gap-2 px-3 py-2 border-b border-border/50 mb-2 text-xs font-medium text-muted-foreground">
        <span className="col-span-2">Proposal No.</span>
        <span className="col-span-5">Project Name</span>
        <span className="col-span-2 text-center">Status</span>
        <span className="col-span-2 text-right">Budget</span>
        <span className="col-span-1"></span>
      </div>

      <div className="space-y-1 max-h-[calc(100vh-300px)] overflow-y-auto">
        {filteredProposals.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No proposals found</p>
          </div>
        ) : (
          filteredProposals.map((proposal) => (
            <div
              key={proposal.id}
              onClick={() => onProposalClick(proposal)}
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
                <div className="grid grid-cols-12 gap-2 items-center">
                  {/* Proposal No */}
                  <div className="col-span-2">
                    <span className="text-xs font-medium text-muted-foreground truncate block">
                      {proposal.proposal_no}
                    </span>
                  </div>

                  {/* Project Name */}
                  <div className="col-span-5">
                    <p className="text-sm font-medium text-foreground truncate">
                      {proposal.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {proposal.submitter_name || 'Unknown'} 
                      {(proposal.workspace_name || proposal.department_name) && (
                        <span> • {proposal.workspace_name || proposal.department_name}</span>
                      )}
                    </p>
                  </div>

                  {/* Status Badge */}
                  <div className="col-span-2 flex justify-center">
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

                  {/* Budget Amount */}
                  <div className="col-span-2 text-right">
                    <span className="text-sm font-semibold text-foreground">
                      {proposal.total_cost || '₹0'}
                    </span>
                  </div>

                  {/* Arrow Icon */}
                  <div className="col-span-1 flex justify-end">
                    <ChevronRight className={`
                      h-4 w-4 transition-all
                      ${hoveredId === proposal.id
                        ? 'text-primary'
                        : 'text-muted-foreground/50'
                      }
                    `} />
                  </div>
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
              Total: ₹{totalAmount.toFixed(1)}L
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
          <span className={`px-2 py-1 text-xs rounded-full ${proposal.status === 'submitted' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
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
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${step.status === 'completed' ? 'bg-green-500' :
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
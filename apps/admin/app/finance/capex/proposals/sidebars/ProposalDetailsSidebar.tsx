'use client';

import { beautifyText, StatusBadge, Badge, formatDate, formatCurrencyCompact, Button, useIqPanel, formatCurrency, Separator } from '@synteraiq/design-system';
import {
  FileText,
  User,
  Calendar,
  Clock,
  DollarSign,
  Building2,
  AlertCircle,
  Tag,
  Target,
  Paperclip,
  TrendingUp,
  Briefcase,
  CheckCircle,
  XCircle,
  ArrowRight,
  Calculator,
  FileCheck,
  Percent,
  MessageSquare,
  Info
} from 'lucide-react';
import { useProposalIQ } from '../ProposalIQContext';
import { DetailItem, DetailSection } from '../../approvals/sidebars/DetailItem';
import { useEffect } from 'react';
import { useMutateSubmitProposal } from '@/src/features/proposals/api/useMutateSubmitProposal';
import { toast } from 'sonner';

export function ProposalDetailsSidebar() {
  const { selectedProposal, proposals, setSelectedProposal } = useProposalIQ();
  const { setIsSidebarOpen } = useIqPanel();
  const submitMutation = useMutateSubmitProposal();

  useEffect(() => {
    // Select first proposal if none selected and proposals are available
    if (!selectedProposal && proposals.length > 0) {
      setSelectedProposal(proposals[0]);
    }
  }, [proposals]);


  if (!selectedProposal) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select a proposal from the list to view details</p>
      </div>
    );
  }

  const formatDateDisplay = (dateString?: string | null) => {
    if (!dateString) return '-';
    const formatted = formatDate(dateString, { style: 'medium' });
    return formatted || '-';
  };

  const formatCurrencyDisplay = (amount?: string | number | null) => {
    if (!amount) return '-';
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return '-';
    return formatCurrencyCompact(numAmount);
  };

  const getStatusVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'destructive';
      case 'submitted':
        return 'secondary';
      case 'draft':
      default:
        return 'outline';
    }
  };

  const getPriorityVariant = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'secondary';
      case 'low':
      default:
        return 'outline';
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-background to-muted/10">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-base font-semibold text-foreground mb-1">
              {selectedProposal.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              Proposal #{selectedProposal.proposal_no}
            </p>
          </div>
          <StatusBadge
            status={selectedProposal.status as any}
            className="ml-2"
          />
        </div>
      </div>

      {/* Key Information Grid */}

      <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-6">
        <div>
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <DollarSign className="h-3.5 w-3.5" />
            <span className="text-xs">Total Amount</span>
          </div>
          <p className="text-xs font-semibold">
            {formatCurrency(selectedProposal.total_cost)}
          </p>
        </div>

        <div>
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Building2 className="h-3.5 w-3.5" />
            <span className="text-xs">Department</span>
          </div>
          <p className="text-xs font-semibold">
            {selectedProposal.department_name || '—'}
          </p>
        </div>

        <div>
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Tag className="h-3.5 w-3.5" />
            <span className="text-xs">Category</span>
          </div>
          <p className="text-xs font-semibold">
            {beautifyText(selectedProposal.category) || '—'}
          </p>
        </div>

        <div>
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Calendar className="h-3.5 w-3.5" />
            <span className="text-xs">Created</span>
          </div>
          <p className="text-xs font-semibold">
            {selectedProposal.created_at
              ? new Date(selectedProposal.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })
              : '—'}
          </p>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-6">

          {/* Core Proposal Information */}
          <DetailSection title="Proposal Information" icon={FileText}>
            <DetailItem
              label="Proposal Name"
              value={selectedProposal.name}
              icon={FileText}
            />
            <DetailItem
              label="Proposal Number"
              value={selectedProposal.proposal_no}
              icon={Tag}
            />
            <DetailItem
              label="Category"
              value={
                <Badge variant={selectedProposal.is_budgeted ? 'success' : 'secondary'}>
                  {beautifyText(selectedProposal.category) || (selectedProposal.is_budgeted ? 'Budgeted' : 'Unbudgeted')}
                </Badge>
              }
              icon={Tag}
            />
            <div className="grid grid-cols-2 gap-4">
              <DetailItem
                label="Priority"
                value={
                  selectedProposal.priority ? (
                    <Badge variant={getPriorityVariant(selectedProposal.priority)}>
                      {selectedProposal.priority}
                    </Badge>
                  ) : '-'
                }
                icon={AlertCircle}
              />

            </div>
          </DetailSection>

          {/* Budget & Financial Information */}
          <DetailSection title="Budget & Financial Details" icon={DollarSign}>
            <DetailItem
              label="Budget Requested"
              value={formatCurrencyDisplay(selectedProposal.total_cost)}
              icon={DollarSign}
              valueClassName="text-primary font-semibold text-lg"
            />
            {selectedProposal.budget_base && (
              <DetailItem
                label="Budget Base"
                value={formatCurrencyDisplay(selectedProposal.budget_base)}
                icon={Calculator}
              />
            )}
            <div className="grid grid-cols-2 gap-4">
              <DetailItem
                label="CAPEX"
                value={formatCurrencyDisplay(selectedProposal.total_capex)}
                icon={TrendingUp}
              />
              <DetailItem
                label="OPEX"
                value={formatCurrencyDisplay(selectedProposal.total_opex)}
                icon={TrendingUp}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <DetailItem
                label="Base Currency"
                value={selectedProposal.base_currency}
                icon={DollarSign}
                compact
              />
              <DetailItem
                label="Original Currency"
                value={selectedProposal.original_currency}
                icon={DollarSign}
                compact
              />
            </div>
          </DetailSection>

          {/* Cost Breakdown */}
          {selectedProposal.cost_breakdown && Object.keys(selectedProposal.cost_breakdown).length > 0 && (
            <DetailSection title="Cost Breakdown" icon={Calculator}>
              <div className="space-y-3">
                {Object.entries(selectedProposal.cost_breakdown).map(([category, costs]) => (
                  <div key={category} className="space-y-2">
                    <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {beautifyText(category)}
                    </div>
                    <div className="pl-4 space-y-1">
                      {Object.entries(costs as Record<string, number>).map(([item, amount]) => (
                        <div key={item} className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{beautifyText(item)}</span>
                          <span className="font-medium">{formatCurrencyDisplay(amount)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </DetailSection>
          )}

          {/* ROI & Business Case */}
          <DetailSection title="Business Case & ROI" icon={Target}>

            <DetailItem
              label="Expected ROI / Payback"
              value={selectedProposal.payback_roi}
              icon={Percent}
            />

            <DetailItem
              label="Business Justification"
              value={selectedProposal.justification || '-'}
              icon={FileText}
            />


          </DetailSection>


          <DetailSection title="AOP Project" icon={Briefcase}>
            <DetailItem
              label="Project Name"
              value={selectedProposal.aop_project_name}
              icon={Briefcase}
            />
          </DetailSection>


          {/* Documents & Attachments */}
          {(selectedProposal.attachment_count > 0 || selectedProposal.has_sow || selectedProposal.has_estimate) && (
            <DetailSection title="Documents" icon={Paperclip}>
              <div className="space-y-2">
                {selectedProposal.has_sow && (
                  <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-md hover:bg-muted transition-colors">
                    <FileCheck className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs text-foreground flex-1">
                      Statement of Work (SOW)
                    </span>
                    <Badge variant="success" className="text-xs">Available</Badge>
                  </div>
                )}
                {selectedProposal.has_estimate && (
                  <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-md hover:bg-muted transition-colors">
                    <Calculator className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs text-foreground flex-1">
                      Cost Estimate
                    </span>
                    <Badge variant="success" className="text-xs">Available</Badge>
                  </div>
                )}
                {selectedProposal.attachment_count > 0 && (
                  <div className="text-xs text-muted-foreground mt-2 p-2 bg-muted/30 rounded">
                    <Paperclip className="h-3 w-3 inline mr-1" />
                    Total attachments: {selectedProposal.attachment_count}
                  </div>
                )}
              </div>
            </DetailSection>
          )}

          {/* Submission & Approval Information */}
          {(selectedProposal.submitter_name || selectedProposal.is_approved) && (
            <DetailSection title="Submission & Approval" icon={User}>
              {selectedProposal.submitter_name && (
                <>
                  <DetailItem
                    label="Submitted By"
                    value={selectedProposal.submitter_name}
                    icon={User}
                  />
                  {selectedProposal.submitted_at && (
                    <DetailItem
                      label="Submitted At"
                      value={formatDateDisplay(selectedProposal.submitted_at)}
                      icon={Calendar}
                    />
                  )}
                </>
              )}
              {selectedProposal.is_approved && (
                <>
                  <DetailItem
                    label="Approval Status"
                    value={
                      <Badge variant="success">
                        Approved
                      </Badge>
                    }
                    icon={CheckCircle}
                  />
                  {selectedProposal.approved_at && (
                    <DetailItem
                      label="Approved At"
                      value={formatDateDisplay(selectedProposal.approved_at)}
                      icon={Calendar}
                    />
                  )}
                </>
              )}
            </DetailSection>
          )}

          {/* Additional Information - Dynamic fields */}
          {/* This section can display any other fields that are present in the proposal */}
          <DetailSection title="Additional Information" icon={Info}>
            <div className="space-y-3 flex flex-col gap-2">
              <DetailItem
                label="Created"
                value={formatDateDisplay(selectedProposal.created_at)}
                icon={Calendar}
                compact
              />
              <DetailItem
                label="Last Updated"
                value={formatDateDisplay(selectedProposal.updated_at)}
                icon={Clock}
                compact
              />

              {selectedProposal.submitted_at && (
                <DetailItem
                  label="Submitted At"
                  value={formatDateDisplay(selectedProposal.submitted_at)}
                  icon={Calendar}
                  compact
                />
              )}

            </div>
          </DetailSection>

        </div>
      </div>
    </div>
  );
}
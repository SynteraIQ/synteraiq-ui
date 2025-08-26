'use client';

import { beautifyText, StatusBadge, Badge, formatDate, formatCurrencyCompact } from '@synteraiq/design-system';
import { 
  FileText, 
  User, 
  Calendar, 
  Clock, 
  DollarSign, 
  Building2, 
  AlertCircle,
  Mail,
  Tag,
  Target,
  Paperclip,
  MessageSquare,
  Users,
  TrendingUp
} from 'lucide-react';
import { useApprovalIQ } from '../ApprovalIQContext';
import { DetailItem, DetailSection } from './DetailItem';
import { useEffect } from 'react';

export function ApprovalDetailsSidebar() {
  const { selectedApproval, selectFirstApproval } = useApprovalIQ();

  useEffect(() => {
    selectFirstApproval();
  }, []);

  if (!selectedApproval) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select an approval from the list to view details</p>
      </div>
    );
  }

  const formatDateDisplay = (dateString?: string) => {
    const formatted = formatDate(dateString, { style: 'medium' });
    return formatted || '-';
  };

  const formatCurrencyDisplay = (amount?: number) => {
    if (!amount) return '-';
    return formatCurrencyCompact(amount);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-background to-muted/10">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-base font-semibold text-foreground mb-1">
              {selectedApproval.project_name || selectedApproval.proposal_name}
            </h3>
            <p className="text-xs text-muted-foreground">
              {beautifyText(selectedApproval.id)}
            </p>
          </div>
          <StatusBadge 
            status={selectedApproval.status as any} 
            className="ml-2"
          />
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-6">
          
          {/* Key Information Section */}
          <DetailSection title="Key Information" icon={FileText}>
            <div className="grid grid-cols-2 gap-4">
              <DetailItem
                label="Department"
                value={selectedApproval.department}
                icon={Building2}
              />
              <DetailItem
                label="Amount"
                value={formatCurrencyDisplay(selectedApproval.amount)}
                icon={DollarSign}
                valueClassName="text-primary font-semibold"
              />
              <DetailItem
                label="Priority"
                value={
                  selectedApproval.priority ? (
                    <Badge variant={
                      selectedApproval.priority === 'high' ? 'destructive' : 
                      selectedApproval.priority === 'medium' ? 'secondary' : 
                      'outline'
                    }>
                      {selectedApproval.priority}
                    </Badge>
                  ) : '-'
                }
                icon={AlertCircle}
              />
              <DetailItem
                label="Urgency"
                value={
                  selectedApproval.urgency ? (
                    <Badge variant={
                      selectedApproval.urgency === 'urgent' ? 'destructive' : 
                      'secondary'
                    }>
                      {selectedApproval.urgency}
                    </Badge>
                  ) : '-'
                }
                icon={Clock}
              />
            </div>
          </DetailSection>

          {/* Requester Information */}
          <DetailSection title="Requester Information" icon={User}>
            <DetailItem
              label="Name"
              value={selectedApproval.requester_name}
              icon={User}
            />
            <DetailItem
              label="Email"
              value={
                selectedApproval.requester_email ? (
                  <a 
                    href={`mailto:${selectedApproval.requester_email}`}
                    className="text-primary hover:underline"
                  >
                    {selectedApproval.requester_email}
                  </a>
                ) : '-'
              }
              icon={Mail}
            />
          </DetailSection>

          {/* Timeline */}
          <DetailSection title="Timeline" icon={Calendar}>
            <div className="space-y-3">
              <DetailItem
                label="Request Date"
                value={formatDateDisplay(selectedApproval.request_date)}
                icon={Calendar}
                compact
              />
              <DetailItem
                label="Due Date"
                value={formatDateDisplay(selectedApproval.due_date)}
                icon={Target}
                compact
                valueClassName={
                  selectedApproval.due_date && new Date(selectedApproval.due_date) < new Date() 
                    ? "text-destructive" 
                    : ""
                }
              />
              <DetailItem
                label="Days Pending"
                value={
                  selectedApproval.days_pending !== undefined ? (
                    <span className={
                      selectedApproval.days_pending > 7 ? "text-destructive" : 
                      selectedApproval.days_pending > 3 ? "text-warning" : 
                      "text-foreground"
                    }>
                      {selectedApproval.days_pending} days
                    </span>
                  ) : '-'
                }
                icon={Clock}
                compact
              />
            </div>
          </DetailSection>

          {/* Budget Information */}
          {selectedApproval.budget_available !== undefined && (
            <DetailSection title="Budget" icon={TrendingUp}>
              <DetailItem
                label="Available Budget"
                value={formatCurrencyDisplay(selectedApproval.budget_available)}
                icon={DollarSign}
                valueClassName="text-green-600 dark:text-green-400"
              />
              <DetailItem
                label="Requested Amount"
                value={formatCurrencyDisplay(selectedApproval.amount)}
                icon={DollarSign}
              />
              <DetailItem
                label="Budget Utilization"
                value={
                  selectedApproval.budget_available && selectedApproval.amount ? (
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>{Math.round((selectedApproval.amount / selectedApproval.budget_available) * 100)}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ 
                            width: `${Math.min(100, (selectedApproval.amount / selectedApproval.budget_available) * 100)}%` 
                          }}
                        />
                      </div>
                    </div>
                  ) : '-'
                }
              />
            </DetailSection>
          )}

          {/* Approval Progress */}
          <DetailSection title="Approval Progress" icon={Users}>
            <div className="space-y-3">
              <DetailItem
                label="Current Stage"
                value={selectedApproval.current_stage || '-'}
                icon={Tag}
                compact
              />
              <DetailItem
                label="Approval Level"
                value={selectedApproval.approval_level || '-'}
                icon={Users}
                compact
              />
              {selectedApproval.current_step !== undefined && selectedApproval.total_steps !== undefined && (
                <DetailItem
                  label="Progress"
                  value={
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Step {selectedApproval.current_step} of {selectedApproval.total_steps}</span>
                        <span>{Math.round((selectedApproval.current_step / selectedApproval.total_steps) * 100)}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ 
                            width: `${(selectedApproval.current_step / selectedApproval.total_steps) * 100}%` 
                          }}
                        />
                      </div>
                    </div>
                  }
                />
              )}
            </div>
          </DetailSection>

          {/* Description */}
          {selectedApproval.description && (
            <DetailSection title="Description" icon={FileText}>
              <div className="text-sm text-muted-foreground leading-relaxed">
                {selectedApproval.description}
              </div>
            </DetailSection>
          )}

          {/* Attachments */}
          {selectedApproval.attachments && selectedApproval.attachments.length > 0 && (
            <DetailSection title="Attachments" icon={Paperclip}>
              <div className="space-y-2">
                {selectedApproval.attachments.map((attachment: any, index: number) => (
                  <div 
                    key={index} 
                    className="flex items-center gap-2 p-2 bg-muted/50 rounded-md hover:bg-muted transition-colors cursor-pointer"
                  >
                    <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs text-foreground flex-1">
                      {attachment.name || `Attachment ${index + 1}`}
                    </span>
                  </div>
                ))}
              </div>
            </DetailSection>
          )}

          {/* Comments */}
          {selectedApproval.comments && selectedApproval.comments.length > 0 && (
            <DetailSection title="Comments" icon={MessageSquare}>
              <div className="space-y-3">
                {selectedApproval.comments.map((comment: any, index: number) => (
                  <div key={index} className="p-3 bg-muted/30 rounded-lg space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium">{comment.author || 'Anonymous'}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDateDisplay(comment.date)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {comment.text}
                    </p>
                  </div>
                ))}
              </div>
            </DetailSection>
          )}

          {/* Metadata */}
          <DetailSection title="Metadata" icon={Clock}>
            <div className="space-y-3">
              <DetailItem
                label="Created"
                value={formatDateDisplay(selectedApproval.created_at)}
                icon={Calendar}
                compact
              />
              <DetailItem
                label="Last Updated"
                value={formatDateDisplay(selectedApproval.updated_at)}
                icon={Clock}
                compact
              />
              {selectedApproval.workflow_id && (
                <DetailItem
                  label="Workflow ID"
                  value={
                    <code className="text-xs bg-muted px-2 py-0.5 rounded">
                      {selectedApproval.workflow_id}
                    </code>
                  }
                  icon={Tag}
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
'use client';

/**
 * ProposalFullDetails Component
 *
 * A comprehensive proposal details component that can be used both from:
 * - List page sidebar (via ProposalIQContext)
 * - Chat dynamic components (via direct data prop)
 *
 * Shows all proposal details including general info, budget, description,
 * cross-utilization, timeline, and attachments.
 */

import { memo } from 'react';
import { cn } from '@synteraiq/design-system/utils/cn';
import { Badge } from '@synteraiq/design-system';
import {
  AlertCircle,
  FileText,
  File,
  ArrowRightLeft,
} from 'lucide-react';
import { useParams } from 'next/navigation';
import { AttachmentsList } from '@/src/features/playbooks/capex/proposals/ui/AttachmentsList';
import { useProposalAttachments, downloadProposalAttachment } from '@/src/features/playbooks/capex/proposals/api/useProposalAttachments';

import type { ProposalFullDetailsProps, ProposalFullDetailsRecord, CrossUtilSelection } from './ProposalFullDetails.types';

// Status badge variant mapping
const STATUS_VARIANT_MAP: Record<string, 'default' | 'success' | 'warning' | 'destructive' | 'outline' | 'secondary'> = {
  approved: 'success',
  completed: 'success',
  rejected: 'destructive',
  failed: 'destructive',
  cancelled: 'destructive',
  pending_approval: 'warning',
  pending: 'warning',
  submitted: 'secondary',
  draft: 'outline',
  on_hold: 'secondary',
};

// Priority badge variant mapping
const PRIORITY_VARIANT_MAP: Record<string, 'default' | 'success' | 'warning' | 'destructive' | 'outline' | 'secondary'> = {
  critical: 'destructive',
  high: 'destructive',
  medium: 'warning',
  low: 'outline',
};

function resolveStatusVariant(data: ProposalFullDetailsRecord) {
  const semantic = data.status_semantic?.toLowerCase();
  if (semantic && STATUS_VARIANT_MAP[semantic]) {
    return STATUS_VARIANT_MAP[semantic];
  }
  const status = data.status?.toLowerCase();
  if (status && STATUS_VARIANT_MAP[status]) {
    return STATUS_VARIANT_MAP[status];
  }
  return 'outline';
}

function resolvePriorityVariant(data: ProposalFullDetailsRecord) {
  const semantic = data.priority_semantic?.toLowerCase();
  if (semantic && PRIORITY_VARIANT_MAP[semantic]) {
    return PRIORITY_VARIANT_MAP[semantic];
  }
  const priority = data.priority?.toLowerCase();
  if (priority && PRIORITY_VARIANT_MAP[priority]) {
    return PRIORITY_VARIANT_MAP[priority];
  }
  return 'outline';
}

function formatCrossUtilType(type: string | null | undefined): string {
  if (!type || type.toLowerCase() === 'none') return 'Regular';
  switch (type.toLowerCase()) {
    case 'internal': return 'Cross-Util (Internal)';
    case 'external': return 'Cross-Util (External)';
    default: return type;
  }
}

/** List / partial payloads often omit *_display; format from ISO/datetime. */
function formatProposedDateTime(
  display: string | null | undefined,
  raw: unknown
): string {
  if (display != null && String(display).trim() !== '') {
    return String(display);
  }
  if (raw == null || raw === '') return '-';
  try {
    if (typeof raw === 'string') {
      const t = raw.trim();
      const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
      if (dateOnly) {
        const y = Number(dateOnly[1]);
        const mo = Number(dateOnly[2]);
        const d = Number(dateOnly[3]);
        return new Date(y, mo - 1, d).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
      }
    }
    const d = raw instanceof Date ? raw : new Date(String(raw));
    if (Number.isNaN(d.getTime())) return String(raw);
    const hasClock =
      d.getHours() !== 0 ||
      d.getMinutes() !== 0 ||
      d.getSeconds() !== 0 ||
      d.getMilliseconds() !== 0;
    if (!hasClock) {
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(raw);
  }
}

export const ProposalFullDetails = memo(function ProposalFullDetails({
  data,
  className,
  playbookSlug: propPlaybookSlug,
}: ProposalFullDetailsProps) {
  const params = useParams();
  const playbookSlug = propPlaybookSlug || (params?.playbookSlug as string) || 'capex';

  const proposalId = data.id;

  // Fetch attachments via list endpoint when proposal has attachments (single source of truth)
  const hasAttachments = data.has_attachments || (data.attachment_count && data.attachment_count > 0) || (data.attachments && data.attachments.length > 0);
  const { data: fetchedAttachments = [], isLoading: isLoadingAttachments } = useProposalAttachments(
    hasAttachments && proposalId ? proposalId : undefined,
    playbookSlug
  );
  const attachmentCount = data.attachment_count ?? data.attachments?.length ?? fetchedAttachments.length ?? 0;

  // Resolved display values
  const statusLabel = data.status_display || data.status || 'Unknown';
  const priorityLabel = data.priority_display || data.priority || 'Medium';
  const budgetRequested = data.amount_display || data.total_cost_display || data.amount_display_full || 'N/A';

  // Check for cross-utilization
  const hasCrossUtil = data.cross_util_type && data.cross_util_type !== 'none';
  const crossUtilSelections = data.cross_util_initiator_selections || [];

  // Contributing departments: aggregate selections by department (id or name), sum amount
  const contributingDepartments = (() => {
    if (!crossUtilSelections.length) return [];
    const byKey = new Map<string, { name: string; amount: number }>();
    for (const sel of crossUtilSelections) {
      const key = (sel.department_id ?? sel.department_name ?? '') || 'Unknown';
      const name = (sel.department_name ?? sel.department_code ?? 'Unknown department').trim() || 'Unknown department';
      const amount = typeof sel.amount === 'number' ? sel.amount : Number(sel.amount) || 0;
      const existing = byKey.get(key);
      if (existing) {
        existing.amount += amount;
      } else {
        byKey.set(key, { name, amount });
      }
    }
    return Array.from(byKey.entries())
      .map(([, v]) => v)
      .sort((a, b) => b.amount - a.amount);
  })();
  const hasContributingDepts = contributingDepartments.length > 0;

  if (!data) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">No proposal data available</p>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col h-full bg-card rounded-lg border', className)}>
      {/* Header */}
      <div className="px-5 py-4 border-b bg-muted/30">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {data.proposal_no && (
              <span className="text-xs font-mono uppercase text-muted-foreground">
                {data.proposal_no}
              </span>
            )}
            <h2 className="text-base font-semibold text-foreground mt-0.5 line-clamp-2">
              {data.name || 'Untitled Proposal'}
            </h2>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant={resolveStatusVariant(data)}>
              {statusLabel}
            </Badge>
            <Badge variant={resolvePriorityVariant(data)} className="text-[10px]">
              {priorityLabel}
            </Badge>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-5 py-5 space-y-6">

          {/* General Section */}
          <Section title="General">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <Field label="Category" inline>
                <Badge variant={data.is_budgeted ? 'default' : 'outline'} className="text-[10px]">
                  {data.category_label || (data.is_budgeted ? 'Budgeted' : 'Unbudgeted')}
                </Badge>
              </Field>
              <Field label="Type" inline>
                {formatCrossUtilType(data.cross_util_type)}
              </Field>
              <Field label="Priority" inline>
                {priorityLabel}
              </Field>
              <Field label="Fiscal Year" inline>
                {data.fiscal_year_display || '-'}
              </Field>
              <Field label="AOP Project" inline>
                {data.aop_project_name || '-'}
              </Field>
              <Field label="Department" inline>
                {data.department_name || '-'}
              </Field>
            </div>
          </Section>

          {/* Budget Section */}
          <Section title="Budget">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <Field label="Budget Requested" inline>
                <span className="font-semibold text-primary">{budgetRequested}</span>
              </Field>
              <Field label="Total Budget" inline>
                {data.total_budget_display || '-'}
              </Field>
            </div>
          </Section>

          {/* Description Section */}
          <Section title="Description">
            <Field label="Description">
              <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">
                {data.description || '-'}
              </p>
            </Field>

            <Field label="Business Justification">
              <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">
                {data.justification || '-'}
              </p>
            </Field>

            <Field label="ROI & Payback">
              {data.payback_roi ? (
                <p className="text-sm font-medium text-green-600 dark:text-green-400">
                  {data.payback_roi}
                </p>
              ) : (
                <p className="text-sm text-foreground/80">-</p>
              )}
            </Field>

            <Field label="Notes for Approval">
              {data.notes_for_approval ? (
                <div className="bg-muted/30 rounded-lg border p-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <p className="text-sm text-muted-foreground">{data.notes_for_approval}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-foreground/80">-</p>
              )}
            </Field>
          </Section>

          {/* Project Details Section */}
          <Section title="Project Details">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <Field label="Project Manager" inline>
                {data.pm_name || '-'}
              </Field>
              <Field label="Proposed Start" inline>
                {formatProposedDateTime(data.proposed_start_date_display, data.proposed_start_date)}
              </Field>
              <Field label="Proposed End" inline>
                {formatProposedDateTime(data.proposed_end_date_display, data.proposed_end_date)}
              </Field>
            </div>
          </Section>

          {/* Cross-Utilization Section */}
          {hasCrossUtil && crossUtilSelections.length > 0 && (
            <Section title="Cross-Utilization">
              <Field label="Type" inline>
                <div className="flex items-center gap-1.5">
                  <ArrowRightLeft className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{formatCrossUtilType(data.cross_util_type)}</span>
                </div>
              </Field>

              <div className="mt-3">
                <p className="text-xs text-muted-foreground mb-2">Source Projects</p>
                <div className="space-y-2">
                  {crossUtilSelections.map((selection, idx) => (
                    <div
                      key={selection.project_id || idx}
                      className="flex items-center justify-between bg-muted/30 rounded-md px-3 py-2 border"
                    >
                      <span className="text-sm font-medium">{selection.project_name}</span>
                      <span className="text-sm text-primary font-semibold">
                        {selection.amount_display}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {hasContributingDepts && (
                <div className="mt-4">
                  <p className="text-xs text-muted-foreground mb-2">Contributing Departments</p>
                  <div className="space-y-2">
                    {contributingDepartments.map((dept, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between bg-muted/30 rounded-md px-3 py-2 border"
                      >
                        <span className="text-sm font-medium">{dept.name}</span>
                        <span className="text-sm text-primary font-semibold">
                          {typeof dept.amount === 'number'
                            ? `₹${dept.amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} L`
                            : '-'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Section>
          )}

          {/* Timeline Section */}
          <Section title="Timeline">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <Field label="Submitted By" inline>
                {data.requester_name || data.submitted_by_name || '-'}
              </Field>
              <Field label="Created" inline>
                {data.created_at_display || '-'}
              </Field>
              <Field label="Updated" inline>
                {data.updated_at_display || '-'}
              </Field>
              <Field label="Submitted" inline>
                {data.submitted_at_display || '-'}
              </Field>
              <Field label="Approved" inline>
                {data.approved_at_display ? (
                  <span className="text-green-600 dark:text-green-400">
                    {data.approved_at_display}
                  </span>
                ) : '-'}
              </Field>
              <Field label="Approved By" inline>
                {data.approver_name || '-'}
              </Field>
            </div>
            <Field label="Turnaround Time" inline>
              {data.tat_display || '-'}
            </Field>
          </Section>

          {/* Workflow Status */}
          {data.current_step_name && (
            <Section title="Workflow">
              <Field label="Current Step">
                <Badge variant="secondary">{data.current_step_name}</Badge>
              </Field>
            </Section>
          )}

          {/* Attachments Section - list from API with View/Download callbacks */}
          {hasAttachments && (
            <Section title="Attachments">
              {isLoadingAttachments ? (
                <div className="bg-muted/30 rounded-lg border border-border p-3">
                  <span className="text-sm text-muted-foreground">Loading attachments…</span>
                </div>
              ) : fetchedAttachments.length > 0 ? (
                <AttachmentsList
                  attachments={fetchedAttachments.map(att => {
                    const name = att.file_name ?? att.filename ?? '';
                    const ext = (att.file_type || '').startsWith('application/')
                      ? `.${(att.file_type || '').split('/').pop() || 'bin'}`
                      : (att.file_type || '').trim() || '';
                    return {
                      id: att.id,
                      file_name: name,
                      file_extension: ext || (name.includes('.') ? name.slice(name.lastIndexOf('.')) : ''),
                      file_size: att.file_size,
                      attachment_type: att.file_type || 'document',
                    };
                  })}
                  proposalId={proposalId}
                  proposalName={data.name || ''}
                  onDownload={(att) => att.id && downloadProposalAttachment(att.id, playbookSlug)}
                  onView={(att) => att.id && downloadProposalAttachment(att.id, playbookSlug)}
                />
              ) : (
                <div className="bg-muted/30 rounded-lg border border-border p-3">
                  <div className="flex items-center gap-2">
                    <File className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {attachmentCount} {attachmentCount === 1 ? 'file' : 'files'} attached
                    </span>
                  </div>
                </div>
              )}
            </Section>
          )}

          {/* Approval/Rejection Notes */}
          {data.approval_notes && (
            <Section title="Approval Notes">
              <div className="bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-900 p-3">
                <p className="text-sm text-foreground">{data.approval_notes}</p>
              </div>
            </Section>
          )}

          {data.rejection_reason && (
            <Section title="Rejection Reason">
              <div className="bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-900 p-3">
                <p className="text-sm text-foreground">{data.rejection_reason}</p>
              </div>
            </Section>
          )}

        </div>
      </div>
    </div>
  );
});

// Helper components
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-muted-foreground tracking-wider uppercase">
        {title}
      </h3>
      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  inline = false
}: {
  label: string;
  children: React.ReactNode;
  inline?: boolean;
}) {
  if (inline) {
    return (
      <div className="space-y-0.5">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-sm font-medium">{children}</div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="text-xs text-muted-foreground">{label}</div>
      {children}
    </div>
  );
}

export default ProposalFullDetails;

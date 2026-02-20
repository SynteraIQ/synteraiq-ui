'use client';

import { Badge, Button, Card, ScrollArea } from '@synteraiq/design-system';
import { X, Calendar, User, DollarSign, AlertCircle, Clock, TrendingUp, FileText } from 'lucide-react';
import type { Node } from '@xyflow/react';
import { cn } from '@synteraiq/design-system';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';
import { useAmountFieldLabels } from '@/src/hooks/useAmountFieldLabels';
import { useDateFieldLabel } from '@/src/hooks/useDateFieldLabel';
import { useTimeFieldLabel } from '@/src/hooks/useTimeFieldLabel';

interface CapexWorkflowStepDetailsProps {
    node: Node | null;
    executionData: any | null;  // TODO: Define proper WorkflowStepStatus type
    onClose: () => void;
}

/**
 * CapexWorkflowStepDetails - Floating sidebar that displays execution details for role nodes
 * 
 * Displays comprehensive information about the workflow step including:
 * - Proposal details (name, number, amount)
 * - Status information
 * - Requester/approver details
 * - TAT metrics
 * - Approval notes
 */
export function CapexWorkflowStepDetails({ node, executionData, onClose }: CapexWorkflowStepDetailsProps) {
    const currencySymbol = useCurrencySymbol();
    const { formatAmountLabel } = useAmountFieldLabels();
    const { formatDateLabel } = useDateFieldLabel();
    const { formatTimeLabel } = useTimeFieldLabel();
    console.log('executionData', executionData, node);
    if (!node || !executionData) {
        return null;
    }

    const data = executionData.data || {};
    const {
        // Entity/Proposal info
        entity_id,
        entity_no,
        entity_name,
        proposal_id,
        proposal_no,
        proposal_name,

        // Status info
        status,
        status_display,
        status_label,

        // Financial info
        amount,
        amount_display,
        category,

        // People info (assigned_to = "Role (names)" from backend; assigned_to_name = legacy single user)
        requester_name,
        approver_name,
        started_by_name,
        started_by_email,
        submitter_name,
        assigned_to,
        assigned_to_name,
        assigned_to_email,
        completed_by_name,
        completed_by_email,

        // Organization info
        department_name,
        workspace_name,
        priority,
        priority_display,

        // Notes
        notes_for_approval,
        approval_notes,

        // Step info
        step_name,
        step_type,
        current_step_name,

        // Timing info (use display/relative versions when available)
        started_at,
        started_at_display,
        started_at_relative,
        submitted_at,
        submitted_at_display,
        submitted_at_relative,
        approved_at,
        approved_at_display,
        approved_at_relative,
        completed_at,
        completed_at_display,
        completed_at_relative,
        assigned_on,
        assigned_on_display,
        assigned_on_relative,

        // SLA/TAT info
        tat_metrics,
        sla_status,
        sla_status_semantic,
        days_pending,
    } = data;

    // Use backend-formatted display fields (backend formats, frontend displays)
    const getDisplayDate = (displayString?: string, relativeString?: string, isoString?: string) => {
        if (displayString) return displayString;
        if (relativeString) return relativeString;
        if (isoString) {
            const parsed = new Date(isoString);
            if (!Number.isNaN(parsed.getTime())) {
                return parsed.toLocaleString();
            }
        }
        return 'N/A';
    };

    // Get category badge variant
    const getCategoryVariant = (category?: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
        switch (category?.toLowerCase()) {
            case 'budgeted':
                return 'default';
            case 'unbudgeted':
                return 'destructive';
            default:
                return 'outline';
        }
    };

    // Get priority badge variant
    const getPriorityVariant = (priority?: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
        switch (priority?.toLowerCase()) {
            case 'high':
                return 'destructive';
            case 'medium':
                return 'default';
            case 'low':
                return 'secondary';
            default:
                return 'outline';
        }
    };

    // Get status badge variant
    const getStatusVariant = (status?: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
        switch (status?.toLowerCase()) {
            case 'approved':
                return 'default';
            case 'pending_approval':
            case 'in_progress':
                return 'secondary';
            case 'rejected':
                return 'destructive';
            default:
                return 'outline';
        }
    };

    // Get SLA status color
    const getSLAColor = (slaStatus?: string) => {
        switch (slaStatus?.toLowerCase()) {
            case 'on_track':
                return 'text-green-600';
            case 'at_risk':
                return 'text-yellow-600';
            case 'overdue':
                return 'text-red-600';
            default:
                return 'text-muted-foreground';
        }
    };

    return (
        <div
            className="absolute top-0 right-0 h-full w-[400px] bg-background border-l border-border shadow-lg z-[100] flex flex-col"
            onClick={(e) => e.stopPropagation()}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
                <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold truncate">Step Details</h3>
                    <p className="text-xs text-muted-foreground truncate">{node.data.label as string}</p>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClose}
                    className="h-8 w-8 p-0 flex-shrink-0 ml-2"
                >
                    <X className="h-4 w-4" />
                </Button>
            </div>

            {/* Content */}
            <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                    {/* Entity/Proposal Information */}
                    {(entity_name || proposal_name || entity_no || proposal_no) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <FileText className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">Entity Information</h4>
                            </div>
                            {(entity_name || proposal_name) && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Name</p>
                                    <p className="text-sm font-medium">{entity_name || proposal_name}</p>
                                </div>
                            )}
                            {(entity_no || proposal_no) && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Number</p>
                                    <p className="text-sm font-mono">{entity_no || proposal_no}</p>
                                </div>
                            )}
                            {(entity_id || proposal_id) && (
                                <div>
                                    <p className="text-xs text-muted-foreground">ID</p>
                                    <p className="text-sm font-mono text-xs">{entity_id || proposal_id}</p>
                                </div>
                            )}
                            {step_name && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Current Step</p>
                                    <p className="text-sm font-medium">{step_name}</p>
                                </div>
                            )}
                        </Card>
                    )}

                    {/* Status, Category & Priority */}
                    {(status_display || status_label || category || priority_display) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <AlertCircle className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">Status & Classification</h4>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {(status_display || status_label) && (
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Status</p>
                                        <Badge variant={getStatusVariant(status)}>{status_display || status_label}</Badge>
                                    </div>
                                )}
                                {category && (
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Category</p>
                                        <Badge variant={getCategoryVariant(category)}>{category}</Badge>
                                    </div>
                                )}
                                {priority_display && (
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Priority</p>
                                        <Badge variant={getPriorityVariant(priority)}>{priority_display}</Badge>
                                    </div>
                                )}
                            </div>
                            {current_step_name && (
                                <div className="mt-2">
                                    <p className="text-xs text-muted-foreground">Current Workflow Step</p>
                                    <p className="text-sm font-medium">{current_step_name}</p>
                                </div>
                            )}
                        </Card>
                    )}

                    {/* Financial & Organization Information */}
                    {(amount_display || amount || department_name || workspace_name) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <DollarSign className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">Financial & Organization</h4>
                            </div>
                            {(amount_display || amount) && (
                                <div>
                                    <p className="text-xs text-muted-foreground">{formatAmountLabel('Amount')}</p>
                                    <p className="text-lg font-bold text-primary">
                                        {amount_display || `${currencySymbol}${amount?.toLocaleString('en-IN')}`}
                                    </p>
                                </div>
                            )}
                            {workspace_name && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Workspace</p>
                                    <p className="text-sm">{workspace_name}</p>
                                </div>
                            )}
                            {department_name && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Department</p>
                                    <p className="text-sm">{department_name}</p>
                                </div>
                            )}
                        </Card>
                    )}

                    {/* People Information */}
                    {(requester_name || approver_name || started_by_name || submitter_name || assigned_to || assigned_to_name || completed_by_name) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <User className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">People</h4>
                            </div>
                            {(started_by_name || submitter_name) && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Started By</p>
                                    <p className="text-sm font-medium">{started_by_name || submitter_name}</p>
                                    {started_by_email && (
                                        <p className="text-xs text-muted-foreground">{started_by_email}</p>
                                    )}
                                </div>
                            )}
                            {/* Prefer backend assigned_to (Role (names)); fallback to assigned_to_name for legacy */}
                            {(assigned_to || assigned_to_name) && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Assigned To</p>
                                    <p className="text-sm font-medium">{assigned_to || assigned_to_name}</p>
                                    {!assigned_to && assigned_to_email && (
                                        <p className="text-xs text-muted-foreground">{assigned_to_email}</p>
                                    )}
                                </div>
                            )}
                            {requester_name && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Requester</p>
                                    <p className="text-sm font-medium">{requester_name}</p>
                                </div>
                            )}
                            {approver_name && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Approver</p>
                                    <p className="text-sm font-medium">{approver_name}</p>
                                </div>
                            )}
                            {completed_by_name && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Completed By</p>
                                    <p className="text-sm font-medium">{completed_by_name}</p>
                                    {completed_by_email && (
                                        <p className="text-xs text-muted-foreground">{completed_by_email}</p>
                                    )}
                                </div>
                            )}
                        </Card>
                    )}

                    {/* Timeline Information */}
                    {(started_at || submitted_at || assigned_on || approved_at || completed_at) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <Calendar className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">Timeline</h4>
                            </div>
                            {(started_at || started_at_display || started_at_relative) && (
                                <div>
                                    <p className="text-xs text-muted-foreground">{formatDateLabel('Started')}</p>
                                    <p className="text-sm">{getDisplayDate(started_at_display, started_at_relative, started_at)}</p>
                                </div>
                            )}
                            {(submitted_at || submitted_at_display || submitted_at_relative) && (
                                <div>
                                    <p className="text-xs text-muted-foreground">{formatDateLabel('Submitted')}</p>
                                    <p className="text-sm">{getDisplayDate(submitted_at_display, submitted_at_relative, submitted_at)}</p>
                                </div>
                            )}
                            {/* Assigned: only when this approval step is active (not Not Started) */}
                            {step_type === 'approval' && ['running', 'waiting', 'on_hold'].includes(status ?? '') && (assigned_on || assigned_on_display || assigned_on_relative) && (
                                <div>
                                    <p className="text-xs text-muted-foreground">{formatDateLabel('Assigned')}</p>
                                    <p className="text-sm">{getDisplayDate(assigned_on_display, assigned_on_relative, assigned_on)}</p>
                                </div>
                            )}
                            {(approved_at || approved_at_display || approved_at_relative) && (
                                <div>
                                    <p className="text-xs text-muted-foreground">{formatDateLabel('Approved')}</p>
                                    <p className="text-sm">{getDisplayDate(approved_at_display, approved_at_relative, approved_at)}</p>
                                </div>
                            )}
                            {(completed_at || completed_at_display || completed_at_relative) && (
                                <div>
                                    <p className="text-xs text-muted-foreground">{formatDateLabel('Completed')}</p>
                                    <p className="text-sm">{getDisplayDate(completed_at_display, completed_at_relative, completed_at)}</p>
                                </div>
                            )}
                        </Card>
                    )}

                    {/* TAT/SLA Metrics */}
                    {(tat_metrics || sla_status || days_pending !== undefined) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <Clock className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">TAT & SLA Metrics</h4>
                            </div>
                            {tat_metrics?.total_elapsed_days !== undefined && (
                                <div className="flex justify-between items-center">
                                    <p className="text-xs text-muted-foreground">Total Elapsed Days</p>
                                    <p className="text-sm font-semibold">{tat_metrics.total_elapsed_days}</p>
                                </div>
                            )}
                            {tat_metrics?.days_at_current_stage !== undefined && (
                                <div className="flex justify-between items-center">
                                    <p className="text-xs text-muted-foreground">Days at Current Stage</p>
                                    <p className="text-sm font-semibold">{tat_metrics.days_at_current_stage}</p>
                                </div>
                            )}
                            {days_pending !== undefined && !tat_metrics?.days_at_current_stage && (
                                <div className="flex justify-between items-center">
                                    <p className="text-xs text-muted-foreground">Days Pending</p>
                                    <p className="text-sm font-semibold">{days_pending}</p>
                                </div>
                            )}
                            {(tat_metrics?.sla_status || sla_status) && (
                                <div className="flex justify-between items-center">
                                    <p className="text-xs text-muted-foreground">{formatTimeLabel('SLA Status')}</p>
                                    <p className={cn('text-sm font-semibold capitalize', getSLAColor(tat_metrics?.sla_status || sla_status))}>
                                        {(tat_metrics?.sla_status || sla_status).replace('_', ' ')}
                                    </p>
                                </div>
                            )}
                        </Card>
                    )}

                    {/* Notes */}
                    {(notes_for_approval || approval_notes) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <TrendingUp className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">Notes</h4>
                            </div>
                            {notes_for_approval && (
                                <div>
                                    <p className="text-xs text-muted-foreground mb-1">Notes for Approval</p>
                                    <p className="text-sm bg-muted/50 p-2 rounded-md">{notes_for_approval}</p>
                                </div>
                            )}
                            {approval_notes && (
                                <div>
                                    <p className="text-xs text-muted-foreground mb-1">Approval Notes</p>
                                    <p className="text-sm bg-muted/50 p-2 rounded-md">{approval_notes}</p>
                                </div>
                            )}
                        </Card>
                    )}

                    {/* Additional Fields */}
                    {Object.keys(data).length > 0 && (
                        <Card className="p-3">
                            <h4 className="text-xs font-semibold mb-2">Additional Information</h4>
                            <div className="space-y-1.5">
                                {Object.entries(data)
                                    .filter(([key]) =>
                                        !['proposal_id', 'proposal_no', 'proposal_name', 'status', 'status_display',
                                            'amount', 'amount_display', 'requester_name', 'approver_name', 'approved_at',
                                            'department_name', 'priority', 'priority_display', 'notes_for_approval',
                                            'approval_notes', 'current_step_name', 'submitted_at', 'tat_metrics'].includes(key)
                                    )
                                    .map(([key, value]) => (
                                        <div key={key} className="text-xs">
                                            <span className="text-muted-foreground">{key.replace(/_/g, ' ')}: </span>
                                            <span className="font-medium">
                                                {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                            </span>
                                        </div>
                                    ))}
                            </div>
                        </Card>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
}


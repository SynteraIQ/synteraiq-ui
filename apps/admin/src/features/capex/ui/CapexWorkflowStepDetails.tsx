'use client';

import { WorkflowStepStatus } from '@/src/features/workflow-builder/api/use-fetch-workflow-running-status';
import { Badge, Button, Card, ScrollArea } from '@synteraiq/design-system';
import { X, Calendar, User, DollarSign, AlertCircle, Clock, TrendingUp, FileText } from 'lucide-react';
import type { Node } from '@xyflow/react';
import { cn } from '@synteraiq/design-system';

interface CapexWorkflowStepDetailsProps {
    node: Node | null;
    executionData: WorkflowStepStatus | null;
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
    console.log('executionData', executionData, node);
    if (!node || !executionData) {
        return null;
    }

    const data = executionData.data || {};
    const {
        proposal_id,
        proposal_no,
        proposal_name,
        status,
        status_display,
        amount,
        amount_display,
        requester_name,
        approver_name,
        approved_at,
        department_name,
        priority,
        priority_display,
        notes_for_approval,
        approval_notes,
        current_step_name,
        submitted_at,
        tat_metrics,
    } = data;

    // Format dates
    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch {
            return dateString;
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
                    {/* Proposal Information */}
                    {(proposal_name || proposal_no) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <FileText className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">Proposal Information</h4>
                            </div>
                            {proposal_name && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Name</p>
                                    <p className="text-sm font-medium">{proposal_name}</p>
                                </div>
                            )}
                            {proposal_no && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Number</p>
                                    <p className="text-sm font-mono">{proposal_no}</p>
                                </div>
                            )}
                            {proposal_id && (
                                <div>
                                    <p className="text-xs text-muted-foreground">ID</p>
                                    <p className="text-sm font-mono text-xs">{proposal_id}</p>
                                </div>
                            )}
                        </Card>
                    )}

                    {/* Status & Priority */}
                    {(status_display || priority_display) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <AlertCircle className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">Status & Priority</h4>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {status_display && (
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Status</p>
                                        <Badge variant={getStatusVariant(status)}>{status_display}</Badge>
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
                                <div>
                                    <p className="text-xs text-muted-foreground">Current Step</p>
                                    <p className="text-sm font-medium">{current_step_name}</p>
                                </div>
                            )}
                        </Card>
                    )}

                    {/* Financial Information */}
                    {(amount_display || amount) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <DollarSign className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">Financial Information</h4>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Amount</p>
                                <p className="text-lg font-bold text-primary">
                                    {amount_display || `₹${amount?.toLocaleString('en-IN')}`}
                                </p>
                            </div>
                            {department_name && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Department</p>
                                    <p className="text-sm">{department_name}</p>
                                </div>
                            )}
                        </Card>
                    )}

                    {/* People Information */}
                    {(requester_name || approver_name) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <User className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">People</h4>
                            </div>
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
                        </Card>
                    )}

                    {/* Timeline Information */}
                    {(submitted_at || approved_at) && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <Calendar className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">Timeline</h4>
                            </div>
                            {submitted_at && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Submitted</p>
                                    <p className="text-sm">{formatDate(submitted_at)}</p>
                                </div>
                            )}
                            {approved_at && (
                                <div>
                                    <p className="text-xs text-muted-foreground">Approved</p>
                                    <p className="text-sm">{formatDate(approved_at)}</p>
                                </div>
                            )}
                        </Card>
                    )}

                    {/* TAT Metrics */}
                    {tat_metrics && (
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                                <Clock className="h-4 w-4 text-primary" />
                                <h4 className="text-xs font-semibold">TAT Metrics</h4>
                            </div>
                            {tat_metrics.total_elapsed_days !== undefined && (
                                <div className="flex justify-between items-center">
                                    <p className="text-xs text-muted-foreground">Total Elapsed Days</p>
                                    <p className="text-sm font-semibold">{tat_metrics.total_elapsed_days}</p>
                                </div>
                            )}
                            {tat_metrics.days_at_current_stage !== undefined && (
                                <div className="flex justify-between items-center">
                                    <p className="text-xs text-muted-foreground">Days at Current Stage</p>
                                    <p className="text-sm font-semibold">{tat_metrics.days_at_current_stage}</p>
                                </div>
                            )}
                            {tat_metrics.sla_status && (
                                <div className="flex justify-between items-center">
                                    <p className="text-xs text-muted-foreground">SLA Status</p>
                                    <p className={cn('text-sm font-semibold capitalize', getSLAColor(tat_metrics.sla_status))}>
                                        {tat_metrics.sla_status.replace('_', ' ')}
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


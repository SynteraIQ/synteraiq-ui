'use client';

import { useFetchWorkflowSteps } from '@/src/features/platform/workflow/api/useFetchWorkflowStatus';
import { Badge, Button } from '@synteraiq/design-system';
import {
    Loader2,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Clock,
    PlayCircle,
    RotateCw,
    Ban,
    Calendar,
    User,
    FileText,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

interface RunDetailViewProps {
    runId: string;
    accountSlug: string;
}

export function RunDetailView({ runId, accountSlug }: RunDetailViewProps) {
    const { data, isLoading, error, refetch } = useFetchWorkflowSteps(runId);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Handle cancel workflow
    const handleCancel = async () => {
        if (!confirm('Are you sure you want to cancel this workflow run?')) return;

        setIsSubmitting(true);
        try {
            const response = await fetchClient(`/workflows/runs/${runId}/cancel`, {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Failed to cancel workflow');
            }

            toast.success('Workflow cancelled successfully');
            refetch();
        } catch (error) {
            toast.error((error as Error).message || 'Failed to cancel workflow');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle resubmit workflow
    const handleResubmit = async () => {
        if (!confirm('Are you sure you want to resubmit this workflow run?')) return;

        setIsSubmitting(true);
        try {
            const response = await fetchClient(`/workflows/runs/${runId}/resubmit`, {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Failed to resubmit workflow');
            }

            const result = await response.json();
            toast.success('Workflow resubmitted successfully');
            refetch();
        } catch (error) {
            toast.error((error as Error).message || 'Failed to resubmit workflow');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <AlertCircle className="h-8 w-8 text-destructive" />
                <p className="text-sm text-muted-foreground">Failed to load workflow details</p>
                <Button variant="outline" size="sm" onClick={() => refetch()}>
                    Try Again
                </Button>
            </div>
        );
    }

    if (!data) {
        return <div className="text-sm text-muted-foreground">No data available</div>;
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed':
                return <CheckCircle2 className="h-5 w-5 text-green-600" />;
            case 'running':
                return <PlayCircle className="h-5 w-5 text-blue-600 animate-pulse" />;
            case 'failed':
                return <XCircle className="h-5 w-5 text-red-600" />;
            case 'pending':
                return <Clock className="h-5 w-5 text-yellow-600" />;
            case 'cancelled':
                return <Ban className="h-5 w-5 text-gray-600" />;
            default:
                return <Clock className="h-5 w-5 text-gray-600" />;
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return <Badge variant="success">Completed</Badge>;
            case 'running':
                return <Badge variant="default" className="bg-blue-500">Running</Badge>;
            case 'failed':
                return <Badge variant="destructive">Failed</Badge>;
            case 'pending':
                return <Badge variant="secondary" className="bg-yellow-500 text-white">Pending</Badge>;
            case 'cancelled':
                return <Badge variant="secondary">Cancelled</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const canCancel = data.status === 'running' || data.status === 'pending';
    const canResubmit = data.status === 'failed' || data.status === 'cancelled';

    return (
        <div className="space-y-6 py-6">
            {/* Status Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {getStatusIcon(data.status)}
                        <div>
                            <h3 className="font-semibold text-lg">{data.workflow_definition_name || 'Workflow Run'}</h3>
                            <p className="text-sm text-muted-foreground">Run ID: {data.id}</p>
                        </div>
                    </div>
                    {getStatusBadge(data.status)}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                    {canCancel && (
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={handleCancel}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Cancelling...
                                </>
                            ) : (
                                <>
                                    <Ban className="h-4 w-4 mr-2" />
                                    Cancel Run
                                </>
                            )}
                        </Button>
                    )}
                    {canResubmit && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleResubmit}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Resubmitting...
                                </>
                            ) : (
                                <>
                                    <RotateCw className="h-4 w-4 mr-2" />
                                    Resubmit
                                </>
                            )}
                        </Button>
                    )}
                </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 p-4 rounded-lg border bg-card">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <User className="h-4 w-4" />
                        Started By
                    </div>
                    <div className="text-sm font-medium">{data.started_by_name || data.started_by_email || 'System'}</div>
                </div>

                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        Started At
                    </div>
                    <div className="text-sm font-medium">{data.started_at_display || 'N/A'}</div>
                </div>

                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <FileText className="h-4 w-4" />
                        Entity
                    </div>
                    <div className="text-sm font-medium">{data.entity_type} - {data.entity_no || data.entity_id}</div>
                </div>

                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4" />
                        Progress
                    </div>
                    <div className="text-sm font-medium">{data.progress_display || `${data.completed_steps || 0}/${data.total_steps || 0}`}</div>
                </div>

                {data.completed_at && (
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            Completed At
                        </div>
                        <div className="text-sm font-medium">{data.completed_at_display || 'N/A'}</div>
                    </div>
                )}

                {data.workspace_name && (
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            Workspace
                        </div>
                        <div className="text-sm font-medium">{data.workspace_name}</div>
                    </div>
                )}
            </div>

            {/* Current Step */}
            {data.current_step_info && (
                <div className="p-4 rounded-lg border bg-card">
                    <h4 className="font-semibold mb-2">Current Step</h4>
                    <div className="space-y-2">
                        <div className="text-sm font-medium">{data.current_step_info.name}</div>
                        {data.current_step_info.assignee_name && (
                            <div className="text-sm text-muted-foreground">
                                Assigned to: {data.current_step_info.assignee_name}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Steps Timeline */}
            {data.steps && data.steps.length > 0 && (
                <div className="space-y-3">
                    <h4 className="font-semibold">Workflow Steps</h4>
                    <div className="space-y-2">
                        {data.steps.map((step, index) => (
                            <div
                                key={step.id || index}
                                className="flex items-start gap-3 p-3 rounded-lg border bg-card"
                            >
                                <div className="mt-0.5">
                                    {getStatusIcon(step.status)}
                                </div>
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <div className="font-medium text-sm">{step.step_name}</div>
                                        {getStatusBadge(step.status)}
                                    </div>
                                    {step.assigned_to_name && (
                                        <div className="text-xs text-muted-foreground">
                                            Assigned to: {step.assigned_to_name}
                                        </div>
                                    )}
                                    {step.completed_at_display && (
                                        <div className="text-xs text-muted-foreground">
                                            Completed: {step.completed_at_display}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

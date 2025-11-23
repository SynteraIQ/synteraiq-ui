'use client';

import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import {
    IQPanelView,
    LinearTable,
    Badge,
    Button,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@synteraiq/design-system';
import { PlayCircle, XCircle, CheckCircle2, Clock, Eye, RotateCw, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFetchWorkflowRuns } from '@/src/features/platform/workflow/api/useFetchWorkflowRuns';
import { useState } from 'react';
import { RunDetailView } from './RunDetailView';
import { useFilteredQuickActions } from '@/src/features/platform/common/hooks/use-filtered-quick-actions';

interface WorkflowRunsIQViewProps {
    accountSlug: string;
}

interface WorkflowRun {
    id: string;
    workflow_name: string;
    workflow_id: string;
    status: 'running' | 'completed' | 'failed' | 'pending';
    started_at: string;
    completed_at?: string;
    duration_seconds?: number;
    triggered_by: string;
    trigger_type: 'manual' | 'scheduled' | 'event';
    scope: 'account' | 'workspace' | 'playbook';
    context?: {
        workspace_name?: string;
        playbook_name?: string;
    };
}

export const WorkflowRunsIQViewComponent = ({ accountSlug }: WorkflowRunsIQViewProps) => {
    const router = useRouter();
    const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    // Fetch workflow runs from API
    const { data, isLoading, error, refetch } = useFetchWorkflowRuns({});

    // ✅ Cleanup handler for Detail dialog
    const handleDetailDialogClose = (open: boolean) => {
        setIsDetailOpen(open);
        if (!open) {
            setSelectedRunId(null);  // Clear stale state
        }
    };

    // Get workflow-specific quick actions filtered by permissions
    const quickActions = useFilteredQuickActions('workflow');

    // Map API response to UI format
    const workflowRuns: WorkflowRun[] = data?.runs?.map(run => {
        // Calculate duration if both timestamps exist
        let duration_seconds: number | undefined;
        if (run.started_at && run.completed_at) {
            const start = new Date(run.started_at).getTime();
            const end = new Date(run.completed_at).getTime();
            duration_seconds = Math.floor((end - start) / 1000);
        }

        return {
            id: run.id,
            workflow_name: run.context?.workflow_name || run.workflow_definition_id,
            workflow_id: run.workflow_definition_id,
            status: run.status as WorkflowRun['status'],
            started_at: run.started_at || new Date().toISOString(),
            completed_at: run.completed_at || undefined,
            duration_seconds,
            triggered_by: run.context?.started_by_email || run.context?.started_by_name || 'System',
            trigger_type: run.context?.trigger_type || 'manual',
            scope: run.context?.scope || 'account',
            context: {
                workspace_name: run.context?.workspace_name,
                playbook_name: run.context?.playbook_name,
            },
        };
    }) || [];

    const formatDuration = (seconds?: number) => {
        if (!seconds) return '-';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    const getStatusIcon = (status: WorkflowRun['status']) => {
        switch (status) {
            case 'completed':
                return <CheckCircle2 className="h-4 w-4 text-green-600" />;
            case 'running':
                return <PlayCircle className="h-4 w-4 text-blue-600 animate-pulse" />;
            case 'failed':
                return <XCircle className="h-4 w-4 text-red-600" />;
            case 'pending':
                return <Clock className="h-4 w-4 text-yellow-600" />;
        }
    };

    const getStatusBadge = (status: WorkflowRun['status']) => {
        switch (status) {
            case 'completed':
                return <Badge variant="success">Completed</Badge>;
            case 'running':
                return <Badge variant="default" className="bg-blue-500">Running</Badge>;
            case 'failed':
                return <Badge variant="destructive">Failed</Badge>;
            case 'pending':
                return <Badge variant="secondary" className="bg-yellow-500 text-white">Pending</Badge>;
        }
    };

    const columns = [
        {
            key: 'workflow',
            label: 'Workflow',
            sortable: true,
            render: (run: WorkflowRun) => (
                <div className="flex items-center gap-2">
                    {getStatusIcon(run.status)}
                    <div className="flex flex-col gap-1">
                        <span className="font-medium text-sm">{run.workflow_name}</span>
                        {run.context?.playbook_name && (
                            <span className="text-xs text-muted-foreground">
                                {run.context.playbook_name}
                            </span>
                        )}
                        {run.context?.workspace_name && (
                            <span className="text-xs text-muted-foreground">
                                {run.context.workspace_name}
                            </span>
                        )}
                    </div>
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (run: WorkflowRun) => (
                <div className="flex flex-col gap-1">
                    {getStatusBadge(run.status)}
                    <span className="text-xs text-muted-foreground">
                        {new Date(run.started_at).toLocaleString()}
                    </span>
                </div>
            ),
        },
        {
            key: 'duration',
            label: 'Duration',
            sortable: true,
            render: (run: WorkflowRun) => (
                <span className="text-sm text-muted-foreground">
                    {formatDuration(run.duration_seconds)}
                </span>
            ),
        },
        {
            key: 'trigger',
            label: 'Triggered By',
            sortable: true,
            render: (run: WorkflowRun) => (
                <div className="flex flex-col gap-1">
                    <span className="text-sm">{run.triggered_by}</span>
                    <Badge variant="outline" className="text-xs w-fit">
                        {run.trigger_type}
                    </Badge>
                </div>
            ),
        },
        {
            key: 'scope',
            label: 'Scope',
            sortable: true,
            render: (run: WorkflowRun) => (
                <Badge
                    variant={
                        run.scope === 'account'
                            ? 'default'
                            : run.scope === 'workspace'
                            ? 'secondary'
                            : 'outline'
                    }
                >
                    {run.scope === 'account' && '🌐 Account'}
                    {run.scope === 'workspace' && '🏢 Workspace'}
                    {run.scope === 'playbook' && '📘 Playbook'}
                </Badge>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            sortable: false,
            render: (run: WorkflowRun) => (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRunId(run.id);
                        setIsDetailOpen(true);
                    }}
                >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                </Button>
            ),
        },
    ];

    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder="Ask about workflow runs, execution history, or troubleshooting..."
        >
            <div className="px-6 py-4 space-y-3">
                {/* Error State */}
                {error && (
                    <div className="p-12 text-center border rounded-lg bg-card">
                        <div className="flex flex-col items-center gap-3">
                            <div className="p-3 rounded-full bg-destructive/10">
                                <AlertCircle className="h-6 w-6 text-destructive" />
                            </div>
                            <div>
                                <p className="font-medium text-sm mb-1">Failed to load workflow runs</p>
                                <p className="text-xs text-muted-foreground">
                                    {(error as Error).message || 'Please try again or contact support'}
                                </p>
                            </div>
                            <Button onClick={() => refetch()} variant="outline" size="sm" className="mt-2">
                                <RotateCw className="h-3.5 w-3.5 mr-1.5" />
                                Retry
                            </Button>
                        </div>
                    </div>
                )}

                {/* Linear Table */}
                {!error && (
                    <LinearTable
                        data={workflowRuns}
                        columns={columns}
                        searchFields={['workflow_name', 'triggered_by']}
                        searchPlaceholder="Search workflow runs..."
                        itemName="workflow runs"
                    />
                )}
            </div>

            {/* Run Detail Dialog */}
            <Dialog open={isDetailOpen} onOpenChange={handleDetailDialogClose}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Workflow Run Details</DialogTitle>
                        <DialogDescription>
                            Detailed information and execution history
                        </DialogDescription>
                    </DialogHeader>

                    {selectedRunId && (
                        <RunDetailView runId={selectedRunId} accountSlug={accountSlug} />
                    )}
                </DialogContent>
            </Dialog>
        </IQPanelView>
    );
};

// Export with permissions
export const WorkflowRunsIQView = exportWithPermissions(
    WorkflowRunsIQViewComponent,
    [PERMISSIONS.WORKFLOW.READ]
);

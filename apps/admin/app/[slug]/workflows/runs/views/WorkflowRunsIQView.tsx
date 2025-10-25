'use client';

import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { IQPanelView, LinearTable, Badge, Button } from '@synteraiq/design-system';
import { PlayCircle, XCircle, CheckCircle2, Clock, Eye, RotateCw, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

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

    // TODO: Replace with actual API call
    const workflowRuns: WorkflowRun[] = [
        {
            id: '1',
            workflow_name: 'CapEx Approval Workflow',
            workflow_id: 'wf-1',
            status: 'completed',
            started_at: '2024-10-25T08:30:00Z',
            completed_at: '2024-10-25T08:35:00Z',
            duration_seconds: 300,
            triggered_by: 'john.doe@company.com',
            trigger_type: 'manual',
            scope: 'playbook',
            context: {
                playbook_name: 'CapExIQ',
            },
        },
        {
            id: '2',
            workflow_name: 'Purchase Order Approval',
            workflow_id: 'wf-2',
            status: 'running',
            started_at: '2024-10-25T09:00:00Z',
            triggered_by: 'system',
            trigger_type: 'scheduled',
            scope: 'account',
        },
        {
            id: '3',
            workflow_name: 'Engineering Work Order',
            workflow_id: 'wf-3',
            status: 'failed',
            started_at: '2024-10-25T07:15:00Z',
            completed_at: '2024-10-25T07:20:00Z',
            duration_seconds: 300,
            triggered_by: 'jane.smith@company.com',
            trigger_type: 'event',
            scope: 'workspace',
            context: {
                workspace_name: 'Engineering Ops',
            },
        },
        {
            id: '4',
            workflow_name: 'CapEx Approval Workflow',
            workflow_id: 'wf-1',
            status: 'completed',
            started_at: '2024-10-24T14:20:00Z',
            completed_at: '2024-10-24T14:25:00Z',
            duration_seconds: 300,
            triggered_by: 'alice.jones@company.com',
            trigger_type: 'manual',
            scope: 'playbook',
            context: {
                playbook_name: 'CapExIQ',
            },
        },
        {
            id: '5',
            workflow_name: 'Purchase Order Approval',
            workflow_id: 'wf-2',
            status: 'pending',
            started_at: '2024-10-25T09:30:00Z',
            triggered_by: 'system',
            trigger_type: 'scheduled',
            scope: 'account',
        },
    ];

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
    ];

    return (
        <IQPanelView showChat={false}>
            <div className="flex-1 overflow-auto p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">Workflow Runs</h1>
                            <p className="text-sm text-muted-foreground mt-1">
                                Execution history and real-time status for all workflows
                            </p>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.location.reload()}
                        >
                            <RotateCw className="h-4 w-4 mr-2" />
                            Refresh
                        </Button>
                    </div>

                    {/* Stats Summary */}
                    <div className="grid grid-cols-4 gap-4">
                        <div className="p-4 rounded-lg border bg-card">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                                Completed
                            </div>
                            <div className="text-2xl font-bold">
                                {workflowRuns.filter(r => r.status === 'completed').length}
                            </div>
                        </div>
                        <div className="p-4 rounded-lg border bg-card">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                <PlayCircle className="h-4 w-4 text-blue-600" />
                                Running
                            </div>
                            <div className="text-2xl font-bold">
                                {workflowRuns.filter(r => r.status === 'running').length}
                            </div>
                        </div>
                        <div className="p-4 rounded-lg border bg-card">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                <XCircle className="h-4 w-4 text-red-600" />
                                Failed
                            </div>
                            <div className="text-2xl font-bold">
                                {workflowRuns.filter(r => r.status === 'failed').length}
                            </div>
                        </div>
                        <div className="p-4 rounded-lg border bg-card">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                <Clock className="h-4 w-4 text-yellow-600" />
                                Pending
                            </div>
                            <div className="text-2xl font-bold">
                                {workflowRuns.filter(r => r.status === 'pending').length}
                            </div>
                        </div>
                    </div>

                    {/* Linear Table */}
                    <LinearTable
                        data={workflowRuns}
                        columns={columns}
                        searchFields={['workflow_name', 'triggered_by']}
                        searchPlaceholder="Search by workflow name or triggered by..."
                        itemName="workflow runs"
                    />
                </div>
            </div>
        </IQPanelView>
    );
};

// Export with permissions
export const WorkflowRunsIQView = exportWithPermissions(
    WorkflowRunsIQViewComponent,
    [PERMISSIONS.WORKFLOW.READ]
);

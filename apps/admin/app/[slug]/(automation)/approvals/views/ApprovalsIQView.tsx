'use client';

import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import {
    IQPanelView,
    LinearTable,
    Badge,
    Button,
} from '@synteraiq/design-system';
import { Clock, Eye, CheckCircle2, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFetchWorkflowRuns } from '@/src/features/platform/workflow/api/useFetchWorkflowRuns';
import { useState } from 'react';
import { useFilteredQuickActions } from '@/src/features/platform/common/hooks/use-filtered-quick-actions';

interface ApprovalsIQViewProps {
    accountSlug: string;
}

interface ApprovalRun {
    id: string;
    workflow_name: string;
    workflow_id: string;
    status: 'pending' | 'running';
    started_at: string;
    triggered_by: string;
    context?: {
        workspace_name?: string;
        playbook_name?: string;
        entity_type?: string;
        entity_id?: string;
    };
}

export const ApprovalsIQViewComponent = ({ accountSlug }: ApprovalsIQViewProps) => {
    const router = useRouter();

    // Fetch workflow runs from API
    const { data, isLoading, error, refetch } = useFetchWorkflowRuns({});

    // Get workflow-specific quick actions filtered by permissions
    const quickActions = useFilteredQuickActions('workflow');

    // Filter runs to only show those with pending approval status
    // In a real implementation, this would be done on the backend
    const approvalRuns: ApprovalRun[] = data?.runs?.filter(run =>
        run.status === 'pending' || run.status === 'running'
    ).map(run => ({
        id: run.id,
        workflow_name: run.context?.workflow_name || run.workflow_definition_id,
        workflow_id: run.workflow_definition_id,
        status: run.status as ApprovalRun['status'],
        started_at: run.started_at || new Date().toISOString(),
        triggered_by: run.context?.started_by_email || run.context?.started_by_name || 'System',
        context: {
            workspace_name: run.context?.workspace_name,
            playbook_name: run.context?.playbook_name,
            entity_type: run.context?.entity_type,
            entity_id: run.context?.entity_id,
        },
    })) || [];

    const getStatusBadge = (status: ApprovalRun['status']) => {
        switch (status) {
            case 'pending':
                return <Badge variant="secondary" className="bg-yellow-500 text-white">Pending Approval</Badge>;
            case 'running':
                return <Badge variant="default" className="bg-blue-500">In Progress</Badge>;
        }
    };

    const columns = [
        {
            key: 'workflow',
            label: 'Workflow',
            sortable: true,
            render: (run: ApprovalRun) => (
                <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-yellow-600" />
                    <div className="flex flex-col gap-1">
                        <span className="font-medium text-sm">{run.workflow_name}</span>
                        {run.context?.playbook_name && (
                            <span className="text-xs text-muted-foreground">
                                {run.context.playbook_name}
                            </span>
                        )}
                    </div>
                </div>
            ),
        },
        {
            key: 'entity',
            label: 'Entity',
            sortable: true,
            render: (run: ApprovalRun) => (
                <div className="flex flex-col gap-1">
                    {run.context?.entity_type && (
                        <Badge variant="outline" className="text-xs w-fit">
                            {run.context.entity_type}
                        </Badge>
                    )}
                    {run.context?.entity_id && (
                        <span className="text-xs text-muted-foreground font-mono">
                            {run.context.entity_id.slice(0, 8)}...
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (run: ApprovalRun) => (
                <div className="flex flex-col gap-1">
                    {getStatusBadge(run.status)}
                    <span className="text-xs text-muted-foreground">
                        {new Date(run.started_at).toLocaleString()}
                    </span>
                </div>
            ),
        },
        {
            key: 'trigger',
            label: 'Triggered By',
            sortable: true,
            render: (run: ApprovalRun) => (
                <span className="text-sm">{run.triggered_by}</span>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            sortable: false,
            render: (run: ApprovalRun) => (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/${accountSlug}/runs?runId=${run.id}`);
                    }}
                >
                    <Eye className="h-4 w-4 mr-1" />
                    Review
                </Button>
            ),
        },
    ];

    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder="Ask about pending approvals, approval workflows, or how to approve..."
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
                                <p className="font-medium text-sm mb-1">Failed to load approvals</p>
                                <p className="text-xs text-muted-foreground">
                                    {(error as Error).message || 'Please try again or contact support'}
                                </p>
                            </div>
                            <Button onClick={() => refetch()} variant="outline" size="sm" className="mt-2">
                                Retry
                            </Button>
                        </div>
                    </div>
                )}

                {/* Linear Table */}
                {!error && (
                    <LinearTable
                        data={approvalRuns}
                        columns={columns}
                        searchFields={['workflow_name', 'triggered_by']}
                        searchPlaceholder="Search pending approvals..."
                        itemName="pending approvals"
                    />
                )}
            </div>
        </IQPanelView>
    );
};

// Export with permissions
export const ApprovalsIQView = exportWithPermissions(
    ApprovalsIQViewComponent,
    [PERMISSIONS.WORKFLOW.READ]
);

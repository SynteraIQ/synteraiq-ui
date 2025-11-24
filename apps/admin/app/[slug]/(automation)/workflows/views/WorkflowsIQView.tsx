'use client';

import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { IQPanelView, LinearTable, Badge, Button } from '@synteraiq/design-system';
import { PlayCircle, FileCode, Trash2, Eye, RotateCw, AlertCircle, Edit2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CreateWorkflowDialog } from '@/src/features/platform/workflow/ui/CreateWorkflowDialog';
import { useFetchWorkflows } from '@/src/features/platform/workflow/api/useFetchWorkflows';
import { useFilteredQuickActions } from '@/src/features/platform/common/hooks/use-filtered-quick-actions';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import type { QuickAction } from '@/src/features/platform/chat/config/iq-quick-actions';

interface WorkflowsIQViewProps {
    accountSlug: string;
}

interface Workflow {
    id: string;
    name: string;
    description: string | null;
    workflow_type: string;
    scope: 'account' | 'workspace' | 'playbook';
    workspace_name?: string;
    playbook_name?: string;
    is_active: boolean;
    version: number;
    created_at: string;
    updated_at: string;
}

export const WorkflowsIQViewComponent = ({ accountSlug }: WorkflowsIQViewProps) => {
    const router = useRouter();
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [includeInactive, setIncludeInactive] = useState(false);
    const { hasPermissions } = usePermissions();

    // Fetch workflows from API
    const { data, isLoading, error, refetch } = useFetchWorkflows({
        include_inactive: includeInactive,
    });

    const workflows: Workflow[] = data?.workflows || [];

    // Get workflow-specific quick actions filtered by permissions
    const baseQuickActions = useFilteredQuickActions('workflow');

    // Override the create-workflow action with custom onClick handler
    const quickActions: QuickAction[] = baseQuickActions.map(action => {
        if (action.id === 'create-workflow') {
            return {
                ...action,
                onClick: () => setIsCreateDialogOpen(true)
            };
        }
        return action;
    });

    const columns = [
        {
            key: 'name',
            label: 'Name',
            sortable: true,
            render: (workflow: Workflow) => (
                <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">{workflow.name}</span>
                    {workflow.description && (
                        <span className="text-xs text-muted-foreground line-clamp-1">
                            {workflow.description}
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: 'scope',
            label: 'Scope',
            sortable: true,
            render: (workflow: Workflow) => (
                <div className="flex flex-col gap-1">
                    <Badge
                        variant={
                            workflow.scope === 'account'
                                ? 'default'
                                : workflow.scope === 'workspace'
                                ? 'secondary'
                                : 'outline'
                        }
                    >
                        {workflow.scope === 'account' && '🌐 Account'}
                        {workflow.scope === 'workspace' && '🏢 Workspace'}
                        {workflow.scope === 'playbook' && '📘 Playbook'}
                    </Badge>
                    {workflow.workspace_name && (
                        <span className="text-xs text-muted-foreground">{workflow.workspace_name}</span>
                    )}
                    {workflow.playbook_name && (
                        <span className="text-xs text-muted-foreground">{workflow.playbook_name}</span>
                    )}
                </div>
            ),
        },
        {
            key: 'type',
            label: 'Type',
            sortable: true,
            render: (workflow: Workflow) => (
                <Badge variant="outline" className="font-mono text-xs">
                    {workflow.workflow_type}
                </Badge>
            ),
        },
        {
            key: 'version',
            label: 'Version',
            sortable: true,
            render: (workflow: Workflow) => (
                <span className="text-sm text-muted-foreground">v{workflow.version}</span>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (workflow: Workflow) => (
                <Badge variant={workflow.is_active ? 'success' : 'secondary'}>
                    {workflow.is_active ? 'Active' : 'Inactive'}
                </Badge>
            ),
        },
    ];

    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder="Ask about workflows, templates, optimization tips, or best practices..."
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
                                <p className="font-medium text-sm mb-1">Failed to load workflows</p>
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
                        data={workflows}
                        columns={columns}
                        searchFields={['name', 'description', 'workflow_type']}
                        searchPlaceholder="Search workflows..."
                        itemName="workflows"
                        onRowClick={(workflow) => {
                            // Navigate to workflow builder on row click
                            router.push(`/${accountSlug}/workflows/${workflow.id}/builder`);
                        }}
                        renderRowActions={(workflow) => (
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2 text-xs"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        router.push(`/${accountSlug}/workflows/${workflow.id}/builder`);
                                    }}
                                >
                                    <Edit2 className="h-3.5 w-3.5 mr-1" />
                                    Edit
                                </Button>
                            </div>
                        )}
                    />
                )}
            </div>

            {/* Create Workflow Dialog */}
            <CreateWorkflowDialog
                isOpen={isCreateDialogOpen}
                onClose={() => setIsCreateDialogOpen(false)}
            />
        </IQPanelView>
    );
};

// Export with permissions
export const WorkflowsIQView = exportWithPermissions(
    WorkflowsIQViewComponent,
    [PERMISSIONS.WORKFLOW.READ]
);

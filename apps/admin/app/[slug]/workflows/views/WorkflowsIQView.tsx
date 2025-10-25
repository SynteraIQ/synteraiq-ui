'use client';

import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { IQPanelView, LinearTable, Badge, Button } from '@synteraiq/design-system';
import { PlayCircle, FileCode, Trash2, Eye, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface WorkflowsIQViewProps {
    userName: string;
    userRole: string;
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

export const WorkflowsIQViewComponent = ({ userName, userRole, accountSlug }: WorkflowsIQViewProps) => {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');

    // TODO: Replace with actual API call
    const workflows: Workflow[] = [
        {
            id: '1',
            name: 'CapEx Approval Workflow',
            description: 'Multi-level approval workflow for capital expenditure proposals',
            workflow_type: 'capex_approval',
            scope: 'playbook',
            playbook_name: 'CapExIQ',
            is_active: true,
            version: 1,
            created_at: '2024-10-01T10:00:00Z',
            updated_at: '2024-10-15T14:30:00Z',
        },
        {
            id: '2',
            name: 'Purchase Order Approval',
            description: 'Standard purchase order approval process',
            workflow_type: 'po_approval',
            scope: 'account',
            is_active: true,
            version: 2,
            created_at: '2024-09-15T08:00:00Z',
            updated_at: '2024-10-10T16:45:00Z',
        },
        {
            id: '3',
            name: 'Engineering Work Order',
            description: 'Field engineering work order workflow',
            workflow_type: 'work_order',
            scope: 'workspace',
            workspace_name: 'Engineering Ops',
            is_active: true,
            version: 1,
            created_at: '2024-10-05T12:00:00Z',
            updated_at: '2024-10-20T09:15:00Z',
        },
    ];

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

    const rowActions = [
        {
            label: 'View Definition',
            icon: <FileCode className="h-4 w-4" />,
            onClick: (workflow: Workflow) => {
                // TODO: Navigate to workflow definition view
                console.log('View workflow:', workflow.id);
            },
        },
        {
            label: 'View Runs',
            icon: <PlayCircle className="h-4 w-4" />,
            onClick: (workflow: Workflow) => {
                // TODO: Navigate to workflow runs view
                console.log('View runs for:', workflow.id);
            },
        },
        {
            label: 'View Details',
            icon: <Eye className="h-4 w-4" />,
            onClick: (workflow: Workflow) => {
                // TODO: Open workflow details modal/page
                console.log('View details:', workflow.id);
            },
        },
    ];

    const quickActions = [
        {
            label: 'Create Workflow',
            icon: <Plus className="h-4 w-4" />,
            onClick: () => {
                // TODO: Open create workflow dialog
                console.log('Create new workflow');
            },
            variant: 'default' as const,
        },
    ];

    // Filter workflows based on search
    const filteredWorkflows = workflows.filter(workflow =>
        workflow.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        workflow.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        workflow.workflow_type.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <IQPanelView showChat={false}>
            <div className="flex-1 overflow-auto p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">Workflows</h1>
                            <p className="text-sm text-muted-foreground mt-1">
                                Manage account-level, workspace-level, and playbook-level workflows
                            </p>
                        </div>
                    </div>

                    {/* Linear Table */}
                    <LinearTable
                        data={filteredWorkflows}
                        columns={columns}
                        searchPlaceholder="Search workflows by name, type, or description..."
                        onSearch={setSearchQuery}
                        rowActions={rowActions}
                        quickActions={quickActions}
                        emptyState={{
                            title: 'No workflows found',
                            description: 'Get started by creating your first workflow definition.',
                            action: {
                                label: 'Create Workflow',
                                onClick: () => console.log('Create workflow'),
                            },
                        }}
                    />
                </div>
            </div>
        </IQPanelView>
    );
};

// Export with permissions
export const WorkflowsIQView = exportWithPermissions(
    WorkflowsIQViewComponent,
    [PERMISSIONS.WORKFLOW.READ]
);

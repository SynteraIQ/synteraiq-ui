'use client';

import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { IQPanelView, LinearTable, Badge, Button } from '@synteraiq/design-system';
import { Play, Settings, Trash2, Eye, Plus, CheckCircle2, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface IntegrationsIQViewProps {
    accountSlug: string;
}

interface Integration {
    id: string;
    name: string;
    description: string | null;
    provider: string;
    integration_type: string;
    is_active: boolean;
    is_connected: boolean;
    last_sync?: string;
    created_at: string;
    updated_at: string;
}

export const IntegrationsIQViewComponent = ({ accountSlug }: IntegrationsIQViewProps) => {
    const router = useRouter();

    // TODO: Replace with actual API call
    const integrations: Integration[] = [
        {
            id: '1',
            name: 'SAP ERP',
            description: 'Enterprise resource planning system integration',
            provider: 'SAP',
            integration_type: 'erp',
            is_active: true,
            is_connected: true,
            last_sync: '2024-10-25T08:30:00Z',
            created_at: '2024-09-01T10:00:00Z',
            updated_at: '2024-10-25T08:30:00Z',
        },
        {
            id: '2',
            name: 'Salesforce CRM',
            description: 'Customer relationship management integration',
            provider: 'Salesforce',
            integration_type: 'crm',
            is_active: true,
            is_connected: true,
            last_sync: '2024-10-25T07:15:00Z',
            created_at: '2024-09-10T14:00:00Z',
            updated_at: '2024-10-25T07:15:00Z',
        },
        {
            id: '3',
            name: 'Jira Project Management',
            description: 'Project tracking and issue management',
            provider: 'Atlassian',
            integration_type: 'project_management',
            is_active: false,
            is_connected: false,
            created_at: '2024-10-01T12:00:00Z',
            updated_at: '2024-10-15T16:30:00Z',
        },
        {
            id: '4',
            name: 'Oracle Financials',
            description: 'Financial management system integration',
            provider: 'Oracle',
            integration_type: 'finance',
            is_active: true,
            is_connected: true,
            last_sync: '2024-10-25T06:00:00Z',
            created_at: '2024-08-15T09:00:00Z',
            updated_at: '2024-10-25T06:00:00Z',
        },
    ];

    const columns = [
        {
            key: 'name',
            label: 'Name',
            sortable: true,
            render: (integration: Integration) => (
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{integration.name}</span>
                        {integration.is_connected && (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                        )}
                        {!integration.is_connected && (
                            <XCircle className="h-4 w-4 text-gray-400" />
                        )}
                    </div>
                    {integration.description && (
                        <span className="text-xs text-muted-foreground line-clamp-1">
                            {integration.description}
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: 'provider',
            label: 'Provider',
            sortable: true,
            render: (integration: Integration) => (
                <Badge variant="outline" className="font-medium">
                    {integration.provider}
                </Badge>
            ),
        },
        {
            key: 'type',
            label: 'Type',
            sortable: true,
            render: (integration: Integration) => (
                <Badge variant="secondary" className="font-mono text-xs">
                    {integration.integration_type}
                </Badge>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (integration: Integration) => (
                <div className="flex flex-col gap-1">
                    <Badge variant={integration.is_active ? 'success' : 'secondary'}>
                        {integration.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                    {integration.is_connected && integration.last_sync && (
                        <span className="text-xs text-muted-foreground">
                            Last sync: {new Date(integration.last_sync).toLocaleString()}
                        </span>
                    )}
                </div>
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
                            <h1 className="text-2xl font-semibold tracking-tight">Integrations</h1>
                            <p className="text-sm text-muted-foreground mt-1">
                                Connect with external systems (ERP, CRM, data sources, etc.)
                            </p>
                        </div>
                        <Button onClick={() => console.log('Add integration')}>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Integration
                        </Button>
                    </div>

                    {/* Linear Table */}
                    <LinearTable
                        data={integrations}
                        columns={columns}
                        searchFields={['name', 'description', 'provider', 'integration_type']}
                        searchPlaceholder="Search integrations by name, provider, or type..."
                        itemName="integrations"
                    />
                </div>
            </div>
        </IQPanelView>
    );
};

// Export with permissions
export const IntegrationsIQView = exportWithPermissions(
    IntegrationsIQViewComponent,
    [PERMISSIONS.INTEGRATION.READ]
);

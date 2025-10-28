'use client';

import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { IQPanelView, LinearTable, Badge } from '@synteraiq/design-system';
import { CheckCircle2, XCircle } from 'lucide-react';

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
    // TODO: Replace with actual API call when integration backend is ready
    const integrations: Integration[] = [];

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
        <IQPanelView
            inputPlaceholder="Ask about integrations, connecting external systems, or API configurations..."
        >
            <div className="px-6 py-4 space-y-3">
                {/* Linear Table */}
                <LinearTable
                    data={integrations}
                    columns={columns}
                    searchFields={['name', 'description', 'provider', 'integration_type']}
                    searchPlaceholder="Search integrations by name, provider, or type..."
                    itemName="integrations"
                />
            </div>
        </IQPanelView>
    );
};

// Export with permissions
export const IntegrationsIQView = exportWithPermissions(
    IntegrationsIQViewComponent,
    [PERMISSIONS.INTEGRATION.READ]
);

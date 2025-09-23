'use client';

import { PermissionsCatalog } from '@/src/features/permissions/ui/PermissionsCatalog';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import {
    Header,
    IQPanelView,
    IQPanel,
    IQPanelViewType,
    useIqPanel
} from '@synteraiq/design-system';
import { Shield } from 'lucide-react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQsProvider } from '@/src/providers/IQsContext';

// Permissions Catalog View Component
const PermissionsCatalogViewComponent = () => {
    const { updateActiveView } = useIqPanel();

    const handleBack = () => {
        updateActiveView('governance-home');
    };

    return (
        <IQPanelView
            inputPlaceholder="Ask about permissions, risk levels, dependencies..."
            className="flex flex-col"
        >
            <Header
                backButton
                onBack={handleBack}
                title="Permissions Catalog"
                description="Browse all available system permissions and their risk levels"
                icon={<Shield className="h-4 w-4 text-primary" />}
            />

            <div className="px-4 py-1 max-w-6xl mx-auto w-full">
                <PermissionsCatalog />
            </div>
        </IQPanelView>
    );
};

// Export with permission check
const PermissionsCatalogView = exportWithPermissions(
    PermissionsCatalogViewComponent,
    [PERMISSIONS.ROLE.READ] // Requires role read permission to view permissions catalog
);

// Main page component
export default function PermissionsPage() {
    const views: IQPanelViewType[] = [
        {
            id: 'permissions-catalog',
            mainComponent: <PermissionsCatalogView />
        }
    ];

    return (
        <IQPanelWrapper>
            <IQsProvider>
                <IQPanel views={views} />
            </IQsProvider>
        </IQPanelWrapper>
    );
}
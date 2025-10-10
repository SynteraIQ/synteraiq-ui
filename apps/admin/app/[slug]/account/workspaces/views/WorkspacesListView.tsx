'use client';

import { useWorkspaceIQ } from '@/src/providers/WorkspaceIQContext';
import { Button, Header, IQPanelView, useIqPanel, Alert, AlertDescription, Breadcrumb } from '@synteraiq/design-system';
import { Building2, PlusIcon, Info } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useEffect } from 'react';
import { WorkspacesList } from '@/src/features/workspace/ui/WorkspacesList';
import { PERMISSIONS, type Workspace } from '@synteraiq/compliance-iq';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';

export const WorkspacesListViewComponent = () => {
    const { hasPermissions } = usePermissions();
    const {
        workspaces,
        paginatedWorkspaces,
        hasWorkspaces,
        isLoading,
        workspaceCount,
        selectedWorkspace,
        setSelectedWorkspace,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        handlePageChange,
        handlePageSizeChange,
        searchQuery,
        setSearchQuery
    } = useWorkspaceIQ();

    const { updateActiveView, SidebarButton, handleActionExecution } = useIqPanel();

    // Custom edit handler to navigate to edit view
    const handleEditWorkspace = (workspace: Workspace) => {
        updateActiveView('create-workspace', { workspaceId: workspace.id });
    };
    const router = useRouter();
    const searchParams = useSearchParams();
    const { slug } = useRequiredSlug();

    // Check for action=create query parameter and module parameter
    useEffect(() => {
        const action = searchParams.get('action');
        const moduleId = searchParams.get('module');

        if (action === 'create') {
            // Navigate to create workspace view with module pre-selected if provided
            updateActiveView('create-workspace', { moduleId });

            // Remove the query parameter after triggering the view change
            router.replace(`/${slug}/account/workspaces`);
        }
    }, [searchParams, updateActiveView, router, slug]);

    const handleGoBack = () => {
        router.push(`/${slug}/account`);
    };

    // Navigate to workspace landing when a workspace is selected from list
    const handleWorkspaceNavigate = (workspace: Workspace) => {
        if (!workspace?.slug) return;
        router.push(`/${slug}/account/workspaces/${workspace.slug}`);
    };

    // Check if user can create workspaces
    const canCreateWorkspace = hasPermissions(PERMISSIONS.WORKSPACE.CREATE);

    // Only show "Create Workspace" action if user has permission
    const quickActions = canCreateWorkspace ? [
        {
            id: 'create-workspace',
            label: 'Create Workspace',
            description: 'Set up a new workspace',
            onClick: () => updateActiveView('create-workspace')
        }
    ] : [];
    // Removed: Manage Domains, Workspace Help (not needed for MVP)

    // Show loading state
    if (isLoading) {
        return (
            <IQPanelView quickActions={quickActions} inputPlaceholder="Ask about workspaces...">
                <div className="container mx-auto px-4 py-4 max-w-7xl">
                    <Breadcrumb
                        items={[
                            { label: 'Account', path: `/${slug}` },
                            { label: 'Workspaces', current: true }
                        ]}
                        onNavigate={(path) => router.push(path)}
                        className="mb-4"
                    />
                    <div className="py-8 flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                </div>
            </IQPanelView>
        );
    }

    // Show empty state if no workspaces
    if (!hasWorkspaces) {
        return (
            <IQPanelView quickActions={quickActions} inputPlaceholder="Ask about workspaces...">
                <div className="container mx-auto px-4 py-4 max-w-7xl">
                    <Breadcrumb
                        items={[
                            { label: 'Account', path: `/${slug}` },
                            { label: 'Workspaces', current: true }
                        ]}
                        onNavigate={(path) => router.push(path)}
                        className="mb-4"
                    />
                    <EmptyWorkspaceState
                        onCreateWorkspace={() => updateActiveView('create-workspace')}
                    />
                </div>
            </IQPanelView>
        );
    }

    return (
        <IQPanelView quickActions={quickActions} inputPlaceholder="Ask about workspaces...">
            <div className="container mx-auto px-4 py-4 max-w-7xl space-y-4">
                <Breadcrumb
                    items={[
                        { label: 'Account', path: `/${slug}` },
                        { label: 'Workspaces', current: true }
                    ]}
                    onNavigate={(path) => router.push(path)}
                />

                {/* Section heading */}
                <div>
                    <p className="text-sm text-muted-foreground">Click on a workspace to access its modules and settings</p>
                </div>

                {/* Workspaces List */}
                <WorkspacesList
                    workspaces={workspaces}
                    paginatedWorkspaces={paginatedWorkspaces}
                    selectedWorkspace={selectedWorkspace}
                    onSelectWorkspace={handleWorkspaceNavigate}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    totalCount={totalCount}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    isSearching={isLoading}
                    onEditWorkspace={handleEditWorkspace}
                />
            </div>
        </IQPanelView>
    );
};

// workspace.read is a default permission for all authenticated users
// No need to wrap with exportWithPermissions
export const WorkspacesListView = WorkspacesListViewComponent;

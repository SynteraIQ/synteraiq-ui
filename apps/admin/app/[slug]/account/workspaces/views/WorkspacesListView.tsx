'use client';

import { useWorkspaceIQ } from '@/src/providers/WorkspaceIQContext';
import { Button, Header, IQPanelView, useIqPanel, Alert, AlertDescription } from '@synteraiq/design-system';
import { Building2, PlusIcon, Info } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useEffect } from 'react';
import { WorkspacesList } from '@/src/features/workspace/ui/WorkspacesList';
import { PERMISSIONS, type Workspace } from '@synteraiq/compliance-iq';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState';

export const WorkspacesListViewComponent = () => {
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

    const quickActions = [
        {
            id: 'create-workspace',
            label: 'Create Workspace',
            description: 'Set up a new workspace',
            onClick: () => updateActiveView('create-workspace')
        },
        {
            id: 'workspace-domains',
            label: 'Manage Domains',
            description: 'Configure workspace domains',
            onClick: () => handleActionExecution({
                id: 'manage-domains',
                label: 'Manage Domains',
                userPrompt: 'Help me understand and manage workspace domains'
            })
        },
        {
            id: 'workspace-help',
            label: 'Workspace Help',
            description: 'Get help with workspaces',
            onClick: () => handleActionExecution({
                id: 'workspace-help',
                label: 'Workspace Help',
                userPrompt: 'What can I do with workspaces? Explain workspace management features and best practices.'
            })
        }
    ];

    // Show loading state
    if (isLoading) {
        return (
            <IQPanelView quickActions={quickActions} inputPlaceholder="Ask about workspace management, domains, or configuration...">
                <Header
                    backButton
                    onBack={handleGoBack}
                    title="Workspaces"
                    description="Loading workspaces..."
                    icon={<Building2 className="h-4 w-4 text-blue-600" />}
                    rightElements={<SidebarButton />}
                />
                <div className="px-4 py-8 flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </IQPanelView>
        );
    }

    // Show empty state if no workspaces
    if (!hasWorkspaces) {
        return (
            <IQPanelView quickActions={quickActions} inputPlaceholder="Ask about workspace creation and setup...">
                <Header
                    backButton
                    onBack={handleGoBack}
                    title="Workspaces"
                    description="No workspaces found"
                    icon={<Building2 className="h-4 w-4 text-blue-600" />}
                    rightElements={
                        <>
                            <Button
                                size="sm"
                                variant="default"
                                onClick={() => updateActiveView('create-workspace')}
                                className="h-8"
                            >
                                <PlusIcon className="h-3 w-3 mr-1" />
                                Create Workspace
                            </Button>
                            <SidebarButton />
                        </>
                    }
                />
                <div className="px-4 py-1">
                    <EmptyWorkspaceState
                        onCreateWorkspace={() => updateActiveView('create-workspace')}
                    />
                </div>
            </IQPanelView>
        );
    }

    return (
        <IQPanelView quickActions={quickActions} inputPlaceholder="Search workspaces by name or description...">
            <Header
                backButton
                onBack={handleGoBack}
                title="Workspaces"
                description="Access and Manage Workspaces"
                icon={<Building2 className="h-4 w-4 text-blue-600" />}
                rightElements={
                    <div className="flex items-center gap-2">
                        <Button
                            onClick={() => updateActiveView('create-workspace')}
                            size="sm"
                            variant="default"
                            className="h-8"
                        >
                            <PlusIcon className="h-3 w-3 mr-1" />
                            Create Workspace
                        </Button>
                        <SidebarButton />
                    </div>
                }
            />

            {/* Panel-level search input below header, consistent with other IQ views */}
            <div className="px-4 py-2">
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search workspaces..."
                    className="h-9 w-full max-w-md px-3 text-sm border rounded"
                />
            </div>

            <div className="px-4 py-1 space-y-3">
                {/* Info Card: Select a workspace to access it */}
                <Alert className="bg-accent/30 border-accent">
                    <Info className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                        Select a workspace to access it
                    </AlertDescription>
                </Alert>

                {/* Workspaces List Component */}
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

export const WorkspacesListView = exportWithPermissions(
    WorkspacesListViewComponent,
    [
        PERMISSIONS.WORKSPACE.READ
    ]
)

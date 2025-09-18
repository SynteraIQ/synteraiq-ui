'use client';

import { useWorkspaceIQ } from '@/src/providers/WorkspaceIQContext';
import { Button, Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { Building2, PlusIcon } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { WelcomeMessage } from '@/src/ui/WelcomeMessage/WelcomeMessage';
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
        handleWorkspaceClick,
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

    // Check for action=create query parameter
    useEffect(() => {
        const action = searchParams.get('action');
        if (action === 'create') {
            // Navigate to create workspace view
            updateActiveView('create-workspace');

            // Remove the query parameter after triggering the view change
            router.replace(`/${slug}/account/workspace`);
        }
    }, [searchParams, updateActiveView, router, slug]);

    const handleGoBack = () => {
        router.push(`/${slug}`);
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
                    title="Workspace IQ"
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
                    title="Workspace IQ"
                    description="No workspaces found"
                    icon={<Building2 className="h-4 w-4 text-blue-600" />}
                    rightElements={
                        <>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateActiveView('create-workspace')}
                                className="text-xs"
                            >
                                <PlusIcon className="h-4 w-4 mr-1" />
                                Create Workspace
                            </Button>
                            <SidebarButton />
                        </>
                    }
                />
                <div className="px-4 py-1">
                    <WelcomeMessage className="mb-3" />
                    <EmptyWorkspaceState
                        onCreateWorkspace={() => updateActiveView('create-workspace')}
                    />
                </div>
            </IQPanelView>
        );
    }

    return (
        <IQPanelView quickActions={quickActions} inputPlaceholder="Ask about workspace management, domains, or configuration...">
            <Header
                backButton
                onBack={handleGoBack}
                title="Workspace IQ"
                description={`Intelligent workspace management • ${workspaceCount} workspace${workspaceCount !== 1 ? 's' : ''}`}
                icon={<Building2 className="h-4 w-4 text-blue-600" />}
                rightElements={
                    <>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateActiveView('create-workspace')}
                            className="text-xs"
                        >
                            <PlusIcon className="h-4 w-4 mr-1" />
                            Create Workspace
                        </Button>
                        <SidebarButton />
                    </>
                }
            />

            <div className="px-4 py-1">
                <WelcomeMessage className="mb-3" />

                {/* Workspaces List Component */}
                <WorkspacesList
                    workspaces={workspaces}
                    paginatedWorkspaces={paginatedWorkspaces}
                    selectedWorkspace={selectedWorkspace}
                    onSelectWorkspace={handleWorkspaceClick}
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
        PERMISSIONS.WORKSPACES.READ
    ]
)

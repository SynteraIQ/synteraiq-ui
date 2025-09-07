'use client';

import { useWorkspaceIQ } from '@/src/providers/WorkspaceIQContext';
import { Button, Header, IQPanelView, useIqPanel, Card } from '@synteraiq/design-system';
import { Building2, PlusIcon, Globe, Users, Settings } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { WelcomeMessage } from '@/src/ui/WelcomeMessage/WelcomeMessage';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState/EmptyWorkspaceState';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useEffect } from 'react';

interface Workspace {
  id: string;
  name: string;
  domain_id: string;
  domain_name: string;
  created_at: string;
  is_active: boolean;
}

export const WorkspacesListView = () => {
    const { 
        workspaces, 
        hasWorkspaces, 
        isLoading,
        workspaceCount,
        selectedWorkspace,
        setSelectedWorkspace
    } = useWorkspaceIQ();
    
    const { updateActiveView, SidebarButton, handleActionExecution } = useIqPanel();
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

    const handleAskAboutWorkspace = (workspace: Workspace) => {
        setSelectedWorkspace(workspace);
        
        const workspaceContext = `Tell me about workspace "${workspace.name}" (ID: ${workspace.id}). Domain: ${workspace.domain_name}, Status: ${workspace.is_active ? 'Active' : 'Inactive'}, Created: ${new Date(workspace.created_at).toLocaleDateString()}. You can ask me about workspace configuration, domains, or management.`;
        
        handleActionExecution({
            id: `ask-workspace-${workspace.id}`,
            label: 'Ask about workspace',
            userPrompt: workspaceContext
        });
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
                
                {/* Workspaces Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {workspaces.map((workspace) => (
                        <Card
                            key={workspace.id}
                            className={`p-4 transition-all duration-200 cursor-pointer hover:shadow-md hover:scale-[1.02] border ${
                                selectedWorkspace?.id === workspace.id 
                                    ? 'border-primary bg-primary/5' 
                                    : 'border-border'
                            }`}
                            onClick={() => handleAskAboutWorkspace(workspace)}
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center space-x-2">
                                    <div className="p-2 rounded-md bg-primary/10 text-primary">
                                        <Building2 className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-foreground text-sm">
                                            {workspace.name}
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            {workspace.domain_name}
                                        </p>
                                    </div>
                                </div>
                                <div className={`px-2 py-1 rounded-full text-xs ${
                                    workspace.is_active 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-gray-100 text-gray-800'
                                }`}>
                                    {workspace.is_active ? 'Active' : 'Inactive'}
                                </div>
                            </div>

                            {/* Metadata */}
                            <div className="space-y-2">
                                <div className="flex items-center text-xs text-muted-foreground">
                                    <Globe className="h-3 w-3 mr-1" />
                                    Domain ID: {workspace.domain_id}
                                </div>
                                <div className="flex items-center text-xs text-muted-foreground">
                                    <Settings className="h-3 w-3 mr-1" />
                                    Created: {new Date(workspace.created_at).toLocaleDateString()}
                                </div>
                            </div>

                            {/* Action Button */}
                            <div className="mt-3">
                                <Button 
                                    variant="ghost" 
                                    size="sm"
                                    className="h-7 px-3 text-xs w-full justify-start hover:bg-primary/5"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleAskAboutWorkspace(workspace);
                                    }}
                                >
                                    <Users className="w-3 h-3 mr-1.5" />
                                    Ask About Workspace
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>
        </IQPanelView>
    );
};
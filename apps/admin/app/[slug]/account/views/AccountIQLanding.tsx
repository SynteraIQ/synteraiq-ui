'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Button, Card, Badge, IQPanelView, PlaybookIcon, getPlaybookIconElement, getPlaybookColors, getAccountModuleColors, getDomainColors, Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@synteraiq/design-system';
import {
  Shield,
  CreditCard,
  Settings,
  Zap
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { tokens } from '@/src/ui/styles/tokens';
import { useAccountPlaybooks } from '@/src/hooks/usePlaybooks';
import { useAuth } from '@/src/providers/AuthContext';
import { WorkspaceSelector } from '@/src/ui/WorkspaceSelector/WorkspaceSelector';
import { usePlaybookWorkspaces } from '@/src/hooks/usePlaybookWorkspaces';
import type { Playbook } from '@/src/types/playbook';
import { useWorkspacesCache } from '@/src/hooks/useWorkspacesCache';
import { useMutateUpdateWorkspace } from '@/src/features/compliance/api/use-mutate-update-workspace';
import { useMutateCreateWorkspace } from '@/src/features/compliance/api/use-mutate-create-workspace';
import { WorkspaceForm, type WorkspaceFormData } from '@synteraiq/compliance-iq';
import { usePlaybooks } from '@/src/hooks/usePlaybooks';
import { toast } from 'sonner';
import type { Workspace } from '@synteraiq/compliance-iq';

interface AccountIQLandingProps {
  accountSlug: string;
}

export const AccountIQLanding = ({ accountSlug }: AccountIQLandingProps) => {
  const router = useRouter();
  const slugContext = useSlug();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const { user } = useAuth();

  // Fetch account-licensed playbooks
  const { playbooks, loading: playbooksLoading } = useAccountPlaybooks(user?.account_id);

  // Fetch all workspaces for enable flow (using cache)
  const { workspaces: allWorkspaces } = useWorkspacesCache();

  // Update workspace mutation
  const { mutateAsync: updateWorkspace, isPending: isUpdatingWorkspace } = useMutateUpdateWorkspace();
  
  // Create workspace mutation
  const { mutateAsync: createWorkspace, isPending: isCreatingWorkspace } = useMutateCreateWorkspace();
  
  // Fetch available playbooks for workspace creation
  const { playbooks: allPlaybooks } = usePlaybooks();

  // Smart redirect: If only 1 workspace, go there directly (optional, can be disabled)
  // Uncomment to enable auto-redirect for single-workspace accounts
  // const { isChecking, shouldRedirect } = useSmartAccountRedirect(accountSlug, true);

  // State for workspace selector
  const [selectedPlaybook, setSelectedPlaybook] = useState<Playbook | null>(null);
  const [showWorkspaceSelector, setShowWorkspaceSelector] = useState(false);
  const [showEnablePrompt, setShowEnablePrompt] = useState(false);
  const [showCreateWorkspaceDialog, setShowCreateWorkspaceDialog] = useState(false);

  // Fetch workspaces where selected playbook is enabled
  const { workspaces, loading: workspacesLoading } = usePlaybookWorkspaces(selectedPlaybook?.id);

  // Smart navigation handler - minimize clicks!
  const handlePlaybookClick = useCallback((playbook: Playbook) => {
    setSelectedPlaybook(playbook);
    // Don't show workspace selector immediately - let useEffect handle it
    // based on whether workspaces exist
  }, []);

  // Auto-navigate if only one workspace (minimize clicks!)
  const handleWorkspaceSelected = useCallback((workspace: { slug: string }) => {
    if (selectedPlaybook) {
      const route = selectedPlaybook.route_base || selectedPlaybook.slug;
      router.push(`/${accountSlug}/account/workspaces/${workspace.slug}/${route}`);
      setShowWorkspaceSelector(false);
      setSelectedPlaybook(null);
    }
  }, [selectedPlaybook, accountSlug, router]);

  // Handle enabling playbook in a selected workspace
  const handleEnableInWorkspace = useCallback(async (workspace: Workspace) => {
    if (!selectedPlaybook) return;
    
    try {
      // Get current enabled playbook IDs
      const currentPlaybookIds = workspace.enabled_playbooks?.map(pb => pb.id) || [];
      
      // Add the new playbook
      const updatedPlaybookIds = [...currentPlaybookIds, selectedPlaybook.id];
      
      // Update workspace
      await updateWorkspace({
        id: workspace.id,
        data: { playbook_ids: updatedPlaybookIds }
      });
      
      toast.success(`${selectedPlaybook.name} enabled in ${workspace.name}`);
      
      // Navigate to the playbook in that workspace
      const route = selectedPlaybook.route_base || selectedPlaybook.slug;
      router.push(`/${accountSlug}/account/workspaces/${workspace.slug}/${route}`);
      
      // Close dialogs
      setShowEnablePrompt(false);
      setSelectedPlaybook(null);
    } catch (error: any) {
      toast.error(error?.message || 'Failed to enable playbook');
    }
  }, [selectedPlaybook, accountSlug, router, updateWorkspace]);

  // Handle workspace creation
  const handleCreateWorkspace = useCallback(async (formData: WorkspaceFormData) => {
    try {
      // Create workspace with the selected playbook pre-enabled
      const workspaceData = {
        ...formData,
        is_default: false,
        playbook_ids: selectedPlaybook ? [selectedPlaybook.id] : []
      };
      
      const result = await createWorkspace({ data: workspaceData as any });
      
      toast.success(`Business Unit "${formData.name}" created successfully`);
      
      // Close the create dialog
      setShowCreateWorkspaceDialog(false);
      
      // If we have a selected playbook, navigate to it in the new workspace
      if (selectedPlaybook && result?.data?.slug) {
        const route = selectedPlaybook.route_base || selectedPlaybook.slug;
        router.push(`/${accountSlug}/account/workspaces/${result.data.slug}/${route}`);
        
        // Close enable prompt as well
        setShowEnablePrompt(false);
        setSelectedPlaybook(null);
      }
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to create Business Unit';
      toast.error(errorMessage);
    }
  }, [selectedPlaybook, accountSlug, router, createWorkspace]);

  // Effect: Smart routing based on workspace count
  useEffect(() => {
    if (selectedPlaybook && workspaces && !workspacesLoading) {
      if (workspaces.length === 0) {
        // No workspaces have this playbook enabled - show enable prompt
        setShowEnablePrompt(true);
      } else if (workspaces.length === 1) {
        // Only 1 workspace - navigate directly!
        const route = selectedPlaybook.route_base || selectedPlaybook.slug;
        router.push(`/${accountSlug}/account/workspaces/${workspaces[0].slug}/${route}`);
        setShowWorkspaceSelector(false);
        setSelectedPlaybook(null);
      } else {
        // Multiple workspaces - show selector
        setShowWorkspaceSelector(true);
      }
    }
  }, [selectedPlaybook, workspaces, workspacesLoading, accountSlug, router]);

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };


  const accountModules = [
    {
      id: 'business-units',
      title: 'Business Units',
      description: 'Manage business units and configurations.',
      iconName: 'briefcase',
      href: buildPath('/account/workspaces'),
      status: 'Active',
      available: true
    },
    {
      id: 'users',
      title: 'Users',
      description: 'Invite and manage users.',
      iconName: 'users',
      href: buildPath('/account/users'),
      status: 'Active',
      available: true
    },
    {
      id: 'roles',
      title: 'Roles & Permissions',
      description: 'Manage roles and access controls.',
      iconName: 'shield',
      href: buildPath('/account/roles'),
      status: 'Active',
      available: true
    }

    // {
    //   id: 'billing',
    //   title: 'Billing',
    //   description: 'Subscriptions, invoices, and usage tracking.',
    //   icon: <CreditCard className="h-4 w-4" />,
    //   href: buildPath('/account/billing'),
    //   status: 'Coming Soon',
    //   statusColor: 'bg-yellow-100 text-yellow-800',
    //   available: false
    // },
    // {
    //   id: 'integrations',
    //   title: 'Integrations',
    //   description: 'API keys, webhooks, and external connections.',
    //   icon: <Zap className="h-4 w-4" />,
    //   href: buildPath('/account/integrations'),
    //   status: 'Coming Soon',
    //   statusColor: 'bg-yellow-100 text-yellow-800',
    //   available: false
    // },
    // {
    //   id: 'settings',
    //   title: 'Settings',
    //   description: 'Account preferences, compliance, and data retention.',
    //   icon: <Settings className="h-4 w-4" />,
    //   href: buildPath('/account/settings'),
    //   status: 'Coming Soon',
    //   statusColor: 'bg-yellow-100 text-yellow-800',
    //   available: false
    // }
  ];

  const handleModuleClick = (module: typeof accountModules[0]) => {
    if (module.available) {
      router.push(module.href);
    }
  };


  return (
    <IQPanelView inputPlaceholder="Ask about account management, users, permissions, or settings...">
      {/* Header with Navigation - No workspace context needed for account pages */}
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext={false}
        compact
      />

      {/* Account Content */}
      <div className="px-6 py-6 space-y-8">
        {/* Licensed Playbooks Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Playbooks</h2>
              <p className="text-sm text-muted-foreground mt-1">
                AI-powered playbooks available for your account
              </p>
            </div>
            {!playbooksLoading && (
              <Badge variant="outline" className="text-xs">
                {playbooks.length} Licensed
              </Badge>
            )}
          </div>

          {playbooksLoading ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-full" />
                </Card>
              ))}
            </div>
          ) : playbooks.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {playbooks.map((playbook) => {
                const colors = getPlaybookColors(playbook.slug);
                const domainColors = playbook.domain ? getDomainColors(playbook.domain) : colors;
                return (
                  <Card
                    key={playbook.id}
                    className="p-4 border-l-4 hover:shadow-md cursor-pointer transition-all"
                    style={{ borderLeftColor: colors.hex }}
                    onClick={() => handlePlaybookClick(playbook)}
                  >
                    <div className="flex items-start gap-3">
                      {/* Colored icon circle */}
                      <div className="flex-shrink-0 p-2 rounded-lg" style={{ backgroundColor: `${colors.hex}15` }}>
                        <span style={{ color: colors.hex }}>
                          <PlaybookIcon name={playbook.icon} className="h-5 w-5" />
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-foreground mb-1">
                          {playbook.name}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {playbook.description}
                        </p>
                        {playbook.domain && (
                          <Badge 
                            variant="secondary" 
                            className="text-xs mt-2"
                            style={{ 
                              backgroundColor: `${domainColors.hex}20`,
                              color: domainColors.hex
                            }}
                          >
                            {playbook.domain}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No playbooks licensed yet. Contact support to add playbooks to your account.
              </p>
            </Card>
          )}
        </div>

        {/* Account Management Section */}
        <div>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-foreground">Account Management</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Configure users, permissions, and business units
            </p>
          </div>

          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {accountModules.map((module) => {
              const colors = getAccountModuleColors(module.id);
              return (
                <Card
                  key={module.id}
                  className={`p-4 border-l-4 ${
                    module.available
                      ? 'hover:shadow-md cursor-pointer'
                      : 'opacity-60 cursor-not-allowed'
                  } transition-all`}
                  style={{ borderLeftColor: colors.hex }}
                  onClick={() => handleModuleClick(module)}
                >
                  <div className="flex items-start gap-3">
                    {/* Colored icon circle */}
                    <div className="flex-shrink-0 p-2 rounded-lg" style={{ backgroundColor: `${colors.hex}15` }}>
                      <span style={{ color: colors.hex }}>
                        <PlaybookIcon name={module.iconName} className="h-5 w-5" />
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-sm font-semibold text-foreground">{module.title}</h3>
                      </div>
                      <p className="text-xs text-muted-foreground">{module.description}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>

      {/* Workspace Selector Dialog */}
      <WorkspaceSelector
        open={showWorkspaceSelector}
        onClose={() => {
          setShowWorkspaceSelector(false);
          setSelectedPlaybook(null);
        }}
        playbookName={selectedPlaybook?.name || ''}
        workspaces={workspaces}
        onSelectWorkspace={handleWorkspaceSelected}
        loading={workspacesLoading}
      />

      {/* Enable Playbook Prompt Dialog */}
      <Dialog 
        open={showEnablePrompt} 
        onOpenChange={(open) => {
          setShowEnablePrompt(open);
          if (!open) {
            setSelectedPlaybook(null);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Enable {selectedPlaybook?.name}</DialogTitle>
            <DialogDescription>
              Select which Business Unit to enable this playbook in
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Playbook Info Card */}
            {selectedPlaybook && (
              <Card className="p-4 border-l-4" style={{ borderLeftColor: getPlaybookColors(selectedPlaybook.slug).hex }}>
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 p-2 rounded-lg" style={{ backgroundColor: `${getPlaybookColors(selectedPlaybook.slug).hex}15` }}>
                    <span style={{ color: getPlaybookColors(selectedPlaybook.slug).hex }}>
                      <PlaybookIcon name={selectedPlaybook.icon} className="h-5 w-5" />
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold mb-1">{selectedPlaybook.name}</h3>
                    <p className="text-xs text-muted-foreground">{selectedPlaybook.description}</p>
                  </div>
                </div>
              </Card>
            )}
            
            {/* Workspace List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">Select Business Unit:</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateWorkspaceDialog(true)}
                  className="text-xs"
                >
                  Create Business Unit
                </Button>
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {allWorkspaces.length === 0 ? (
                  <Card className="p-4 text-center">
                    <p className="text-sm text-muted-foreground mb-3">
                      No Business Units found. Create one first to enable playbooks.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowCreateWorkspaceDialog(true)}
                    >
                      Create Business Unit
                    </Button>
                  </Card>
                ) : (
                  allWorkspaces.map((workspace) => (
                    <Card
                      key={workspace.id}
                      className={`p-3 hover:shadow-md cursor-pointer transition-all ${isUpdatingWorkspace ? 'opacity-50 pointer-events-none' : ''}`}
                      onClick={() => handleEnableInWorkspace(workspace)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium">{workspace.name}</h4>
                          {workspace.description && (
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">{workspace.description}</p>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground ml-3">
                          {workspace.enabled_playbooks?.length || 0} playbooks
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Workspace Dialog */}
      <Dialog 
        open={showCreateWorkspaceDialog} 
        onOpenChange={setShowCreateWorkspaceDialog}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Business Unit</DialogTitle>
            <DialogDescription>
              Create a new Business Unit{selectedPlaybook && ` and enable ${selectedPlaybook.name}`}
            </DialogDescription>
          </DialogHeader>
          
          <WorkspaceForm
            onSubmit={handleCreateWorkspace}
            onCancel={() => setShowCreateWorkspaceDialog(false)}
            isLoading={isCreatingWorkspace}
            submitText={selectedPlaybook ? `Create & Enable ${selectedPlaybook.name}` : 'Create Business Unit'}
            availablePlaybooks={allPlaybooks.map(pb => ({
              id: pb.id,
              name: pb.name,
              description: pb.description,
              icon: pb.icon,
              category: pb.category,
              domain: pb.domain
            }))}
            showPlaybookSelection={false} // Don't show playbook selection since we're pre-selecting
          />
        </DialogContent>
      </Dialog>
    </IQPanelView>
  );
};
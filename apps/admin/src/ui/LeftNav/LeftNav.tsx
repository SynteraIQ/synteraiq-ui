'use client';

import { Button, getPlaybookIconElement, getPlaybookColors, getAccountModuleIcon, getModuleInfo, Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, Card } from '@synteraiq/design-system';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { usePathname, useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';
import { useWorkspacePlaybooks, useAccountPlaybooks } from '@/src/hooks/usePlaybooks';
import { useWorkspacesCache } from '@/src/hooks/useWorkspacesCache';
import { useMutateUpdateWorkspace } from '@/src/features/compliance/api/use-mutate-update-workspace';
import { toast } from 'sonner';
import { useMemo, useCallback, useEffect } from 'react';
import { useAuth } from '@/src/providers/AuthContext';
import { WorkspaceSelector } from '@/src/ui/WorkspaceSelector/WorkspaceSelector';
import type { PlaybookSubModule } from '@/src/types/playbook';

// Import new hooks
import { useActiveNavState } from './hooks/useActiveNavState';
import { useSmartRouting } from './hooks/useSmartRouting';
import { usePersistedNavState } from './hooks/usePersistedNavState';
import { useNavItems } from './hooks/useNavItems';

// Import new components
import { NavSkeleton } from './components/NavSkeleton';
import { NavError } from './components/NavError';
import { NoPlaybooksMessage } from './components/NoPlaybooksMessage';
import { LeftNavErrorBoundary } from './components/LeftNavErrorBoundary';

// Import utilities
import { getHoverClass, getFocusClass } from './utils/animations';

function LeftNavInner({ collapsed = false }: { collapsed?: boolean }) {
  const { hasPermissions } = usePermissions();
  const pathname = usePathname();
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const { workspacePlural, workspaceSingular } = useWorkspaceTerminology();
  const { user } = useAuth();

  // Use active nav state hook
  const {
    isAccountLevel,
    isInsideWorkspace: isInsideBU,
    currentWorkspaceSlug: currentBuSlug,
    isPlaybookActive,
    isSubModuleActive,
    isExactMatch,
    isPrefixMatch,
  } = useActiveNavState(pathname);

  // Use centralized workspace cache
  const { workspaces: allWorkspaces, getWorkspaceBySlug, isLoading: workspacesCacheLoading, error: workspacesCacheError } = useWorkspacesCache();
  
  
  // Enable playbook functionality
  const { mutateAsync: updateWorkspace, isPending: isUpdatingWorkspace } = useMutateUpdateWorkspace();

  // Find the workspace from cache
  const currentWorkspace = useMemo(() => {
    if (!currentBuSlug) return undefined;
    return getWorkspaceBySlug(currentBuSlug);
  }, [currentBuSlug, getWorkspaceBySlug]);

  const currentWorkspaceId = currentWorkspace?.id;

  // Redirect to account if workspace is deleted (not in cache after loading)
  useEffect(() => {
    if (currentBuSlug && !currentWorkspace && !workspacesCacheLoading) {
      // Workspace was deleted or doesn't exist - redirect to account
      router.push(`/${slug}/account`);
    }
  }, [currentBuSlug, currentWorkspace, workspacesCacheLoading, slug, router]);

  // Load playbooks based on context
  // - Account level: show licensed playbooks
  // - Workspace level: show enabled playbooks
  const {
    playbooks: workspacePlaybooks,
    loading: workspacePlaybooksLoading,
    error: workspacePlaybooksError,
  } = useWorkspacePlaybooks(isInsideBU ? currentWorkspaceId : undefined);

  const {
    playbooks: accountPlaybooks,
    loading: accountPlaybooksLoading,
    error: accountPlaybooksError,
  } = useAccountPlaybooks(isAccountLevel ? user?.account_id : undefined);

  // Use the appropriate playbooks based on context
  const playbooks = isInsideBU ? workspacePlaybooks : accountPlaybooks;
  const playbooksLoading = isInsideBU ? workspacePlaybooksLoading : accountPlaybooksLoading;
  const playbooksError = isInsideBU ? workspacePlaybooksError : accountPlaybooksError;

  // Use smart routing hook
  const {
    selectedPlaybook,
    showWorkspaceSelector,
    showEnablePrompt,
    enabledWorkspaces,
    workspacesLoading,
    workspacesError,
    handlePlaybookClick,
    handleWorkspaceSelected,
    handleClose,
  } = useSmartRouting(slug, isAccountLevel);

  // Use persisted nav state hook
  const { expandedPlaybooks, togglePlaybook, expandPlaybook, isExpanded } = usePersistedNavState();
  
  // Handle enabling playbook in a selected workspace
  const handleEnableInWorkspace = useCallback(async (workspace: any) => {
    if (!selectedPlaybook) return;
    
    try {
      // Get current enabled playbook IDs
      const currentPlaybookIds = workspace.enabled_playbooks?.map((pb: any) => pb.id) || [];
      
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
      router.push(`/${slug}/account/workspaces/${workspace.slug}/${route}`);
      
      // Close dialogs
      handleClose();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to enable playbook');
    }
  }, [selectedPlaybook, slug, router, updateWorkspace, handleClose]);
  
  // Get user permissions for RBAC checks
  const userPermissions = useMemo(() => 
    (user?.permissions || []).map((p: any) => p.name || p),
    [user]
  );
  
  // Helper: Check if user has permission for a sub-module
  const hasSubModulePermission = useCallback((subModule: PlaybookSubModule): boolean => {
    // All sub-modules require explicit permission (Option C)
    if (!subModule.required_permission) {
      console.warn(`Sub-module ${subModule.id} missing required_permission - denying by default`);
      return false;
    }
    
    // Check if user has the required permission
    return userPermissions.includes(subModule.required_permission);
  }, [userPermissions]);
  
  // Helper: Get sub-modules for a playbook (normalize Library/Upload -> Documents)
  const getPlaybookSubModules = useCallback((playbook: any): PlaybookSubModule[] => {
    const subs: PlaybookSubModule[] = playbook.navigation?.sub_modules || [];
    return subs.map((sm) => {
      if (!sm) return sm;
      // Rename Library -> Documents
      if (sm.id === 'library' || sm.label === 'Library') {
        return { ...sm, label: 'Documents' };
      }
      // Rename Upload -> Documents and adjust common routes
      if (sm.id === 'upload' || sm.label === 'Upload') {
        let route = sm.route || '';
        if (route.startsWith('/knowledge/') && route.includes('/upload')) {
          route = route.replace('/upload', '/documents-library');
        } else if (route.includes('/upload')) {
          route = route.replace('/upload', '/documents');
        }
        return { ...sm, label: 'Documents', route } as PlaybookSubModule;
      }
      return sm;
    });
  }, []);
  
  // Auto-expand playbook if we're currently inside it
  useEffect(() => {
    playbooks.forEach((pb) => {
      const routeBase = pb.route_base || pb.slug;
      if (pathname?.includes(`/${routeBase}`)) {
        expandPlaybook(pb.slug);
      }
    });
  }, [pathname, playbooks, expandPlaybook]);


  // Use nav items hook
  const { accountItems, workspaceManagementItems, standardProducts, customPlaybooks } = useNavItems({
    slug,
    currentWorkspaceSlug: currentBuSlug,
    isAccountLevel,
    isInsideWorkspace: isInsideBU,
    playbooks,
    playbooksLoading,
    hasPermissions,
  });

  // Handle loading state for workspace cache (critical for workspace context)
  if (isInsideBU && workspacesCacheLoading) {
    return <NavSkeleton />;
  }

  // Handle workspace cache error
  if (isInsideBU && workspacesCacheError) {
    return (
      <div className="p-2">
        <NavError
          message="Failed to load workspace"
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  // Handle playbooks loading state
  if (playbooksLoading && playbooks.length === 0) {
    return <NavSkeleton />;
  }

  // Handle playbooks error
  if (playbooksError) {
    return (
      <div className="p-2">
        <NavError
          message="Failed to load playbooks"
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  return (
    <nav 
      className="flex flex-col gap-1 pr-2" 
      aria-label="Main navigation"
      role="navigation"
    >
      {!isInsideBU ? (
        // Show Account navigation
        <>
          {!collapsed && (
            <div 
              className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground"
              role="heading"
              aria-level={2}
            >
              Account
            </div>
          )}
          {accountItems.map((item) => {
            const active =
              item.key === 'overview' ? isExactMatch(item.href) : isPrefixMatch(item.href);
            const moduleInfo = getModuleInfo(item.moduleId);
            
            return (
              <div key={item.key} className="relative">
                {/* Colored indicator bar for non-active items */}
                {!active && (
                  <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r ${moduleInfo.iconBg}`} />
                )}
                <Button
                  variant={active ? 'default' : 'ghost'}
                  size="sm"
                  className={`h-7 px-2 justify-start text-xs w-full ${active ? '' : 'hover:bg-primary/5'}`}
                  onClick={() => router.push(item.href)}
                >
                  <span className="mr-2 inline-flex items-center">
                    {getAccountModuleIcon(item.moduleId, `h-3.5 w-3.5 ${active ? '' : moduleInfo.iconColor}`)}
                  </span>
                  {!collapsed && item.label}
                </Button>
              </div>
            );
          })}
          
          {/* Removed System Admin Section - not needed for OnPrem */}
          
          {/* Separator and Playbooks section for Account level */}
          {isAccountLevel && (
            <>
              <div className="my-2 border-t border-border/60" />
              {!collapsed && (
                <div className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Playbooks</div>
              )}
              {standardProducts.length === 0 && !playbooksLoading && (
                <NoPlaybooksMessage />
              )}
              {standardProducts.map((item) => {
                const active = isPlaybookActive(item.href);
                const playbook = item.playbook; // Already included in nav items
                const playbookColors = getPlaybookColors(item.playbookSlug);
                
                return (
                  <div key={item.key} className="relative">
                    {/* Colored indicator for non-active playbooks */}
                    {!active && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r" style={{ backgroundColor: `${playbookColors.hex}20` }} />
                    )}
                    <Button
                      variant={active ? 'default' : 'ghost'}
                      size="sm"
                      className={`h-7 px-2 justify-start text-xs w-full ${active ? '' : 'hover:bg-primary/5'}`}
                      onClick={() => {
                        if (playbook) {
                          handlePlaybookClick(playbook, item.href);
                        } else {
                          router.push(item.href);
                        }
                      }}
                      title={!collapsed ? undefined : item.fullLabel}
                    >
                      <span className="mr-2 inline-flex items-center" style={!active ? { color: playbookColors.hex } : {}}>
                        {getPlaybookIconElement(item.iconName, 'h-3.5 w-3.5')}
                      </span>
                      {!collapsed && item.label}
                    </Button>
                  </div>
                );
              })}
            </>
          )}
        </>
      ) : (
        // Show Business Unit navigation
        <>
          {/* Back to Account button at top */}
          <Button
            variant="ghost"
            size="sm"
            className={`h-7 px-2 justify-start text-xs hover:bg-primary/5 mb-2 ${getFocusClass()} ${getHoverClass(false)}`}
            onClick={() => router.push(`/${slug}/account`)}
            aria-label="Back to Account overview"
          >
            <span className="mr-2 inline-flex items-center">←</span>
            {!collapsed && 'Back to Account'}
          </Button>
          
          {!collapsed && (
            <div 
              className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground"
              role="heading"
              aria-level={2}
            >
              {workspaceSingular}
            </div>
          )}
          {workspaceManagementItems.map((item) => {
            // Exact match for Overview, prefix match for others
            const active =
              item.key === 'bu-overview' ? isExactMatch(item.href) : isPrefixMatch(item.href);
            const moduleInfo = getModuleInfo(item.moduleId);
            
            return (
              <div key={item.key} className="relative">
                {/* Colored indicator bar for non-active items */}
                {!active && (
                  <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r ${moduleInfo.iconBg}`} />
                )}
                <Button
                  variant={active ? 'default' : 'ghost'}
                  size="sm"
                  className={`h-7 px-2 justify-start text-xs w-full ${active ? '' : 'hover:bg-primary/5'}`}
                  onClick={() => router.push(item.href)}
                >
                  <span className="mr-2 inline-flex items-center">
                    {getAccountModuleIcon(item.moduleId, `h-3.5 w-3.5 ${active ? '' : moduleInfo.iconColor}`)}
                  </span>
                  {!collapsed && item.label}
                </Button>
              </div>
            );
          })}
          
          {/* Separator for Playbooks */}
          <div className="my-2 border-t border-border/60" aria-hidden="true" />
          {!collapsed && (
            <div 
              className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground"
              role="heading"
              aria-level={2}
            >
              Playbooks
            </div>
          )}
          
          {/* Empty state for no playbooks */}
          {standardProducts.length === 0 && customPlaybooks.length === 0 && !playbooksLoading && (
            <NoPlaybooksMessage />
          )}
          
          {/* Standard Playbooks with Sub-Modules */}
          {standardProducts.map((item) => {
            const playbook = item.playbook;
            const active = isPlaybookActive(item.href);
            const expanded = playbook && isExpanded(playbook.slug);
            const subModules = playbook && isInsideBU ? getPlaybookSubModules(playbook) : [];
            const hasSubModules = subModules.length > 0 && isInsideBU;
            const playbookColors = getPlaybookColors(item.playbookSlug);
            
            const toggle = (e: React.MouseEvent) => {
              e.stopPropagation();
              if (playbook) {
                togglePlaybook(playbook.slug);
              }
            };
            
            return (
              <div key={item.key} className="relative">
                {/* Colored indicator for non-active playbooks */}
                {!active && (
                  <div
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r"
                    style={{ backgroundColor: `${playbookColors.hex}20` }}
                  />
                )}
                
                {/* Main Playbook Button */}
                <div className="flex items-center">
                  {hasSubModules && !collapsed && (
                    <button
                      onClick={toggle}
                      className="p-1 hover:bg-primary/5 rounded transition-all duration-200"
                      aria-label={expanded ? `Collapse ${item.label} sub-modules` : `Expand ${item.label} sub-modules`}
                      aria-expanded={expanded}
                    >
                      <div className="transition-transform duration-200" style={{ transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
                        <ChevronDown className="h-3 w-3 text-muted-foreground" />
                      </div>
                    </button>
                  )}
                  <Button
                    variant={active && !expanded ? 'default' : 'ghost'}
                    size="sm"
                    className={`flex-1 h-7 px-2 justify-start text-xs ${
                      active && !expanded ? '' : 'hover:bg-primary/5'
                    }`}
                    onClick={() => {
                      if (playbook) {
                        handlePlaybookClick(playbook, item.href);
                      } else {
                        router.push(item.href);
                      }
                    }}
                    title={item.fullLabel}
                  >
                    <span
                      className="mr-2 inline-flex items-center shrink-0"
                      style={expanded || !active ? { color: playbookColors.hex } : {}}
                    >
                      {getPlaybookIconElement(item.iconName, 'h-3.5 w-3.5')}
                    </span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Button>
                </div>
                
                {/* Sub-Modules (when expanded) */}
                {expanded && hasSubModules && !collapsed && (
                  <div className="ml-6 mt-1 space-y-0.5 animate-in slide-in-from-top-2 fade-in duration-200">
                    {subModules.map((subModule) => {
                      const subModuleHref = isInsideBU
                        ? `/${slug}/account/workspaces/${currentBuSlug}${subModule.route}`
                        : `/${slug}${subModule.route}`;
                      const subModuleActive = isSubModuleActive(subModuleHref);
                      const hasPermission = hasSubModulePermission(subModule);
                      
                      return (
                        <Button
                          key={subModule.id}
                          variant={subModuleActive ? 'default' : 'ghost'}
                          size="sm"
                          className={`h-6 px-2 justify-start text-[11px] w-full ${
                            !hasPermission ? 'opacity-50 cursor-not-allowed' : ''
                          } ${subModuleActive ? '' : 'hover:bg-primary/5'} ${getFocusClass()} ${getHoverClass(subModuleActive)}`}
                          onClick={() => hasPermission && router.push(subModuleHref)}
                          disabled={!hasPermission}
                          title={subModule.description}
                          data-nav-key={`submodule-${subModule.id}`}
                          aria-label={`Navigate to ${subModule.label}`}
                          aria-current={subModuleActive ? 'page' : undefined}
                          aria-disabled={!hasPermission}
                        >
                          <span className="truncate">{subModule.label}</span>
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          
          {/* Separator between standard and custom playbooks */}
          {customPlaybooks.length > 0 && (
            <>
              <div className="my-2 border-t border-border/40" aria-hidden="true" />
              {!collapsed && customPlaybooks.length > 0 && (
                <div 
                  className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground"
                  role="heading"
                  aria-level={2}
                >
                  Custom
                </div>
              )}
            </>
          )}
          
          {/* Custom Playbooks */}
          {customPlaybooks.map((item) => {
            const active = isPlaybookActive(item.href);
            const playbookColors = getPlaybookColors(item.playbookSlug);
            const tooltipText = item.description
              ? `${item.fullLabel || item.label}\n${item.description}`
              : item.fullLabel || item.label;
            
            return (
              <div key={item.key} className="relative">
                {/* Colored indicator for non-active playbooks */}
                {!active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r" style={{ backgroundColor: `${playbookColors.hex}20` }} />
                )}
                <Button
                  variant={active ? 'default' : 'ghost'}
                  size="sm"
                  className={`h-7 px-2 justify-start text-xs w-full ${active ? '' : 'hover:bg-primary/5'}`}
                  onClick={() => router.push(item.href)}
                  title={tooltipText}
                >
                  <span className="mr-2 inline-flex items-center shrink-0" style={!active ? { color: playbookColors.hex } : {}}>
                    {getPlaybookIconElement(item.iconName, 'h-3.5 w-3.5')}
                  </span>
                  {!collapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </Button>
              </div>
            );
          })}
        </>
      )}

      {/* Workspace Selector Dialog */}
      <WorkspaceSelector
        open={showWorkspaceSelector}
        onClose={handleClose}
        playbookName={selectedPlaybook?.name || ''}
        workspaces={enabledWorkspaces || []}
        onSelectWorkspace={handleWorkspaceSelected}
        loading={workspacesLoading}
      />

      {/* Enable Playbook Prompt Dialog */}
      <Dialog 
        open={showEnablePrompt} 
        onOpenChange={(open) => {
          if (!open) {
            handleClose();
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
                      {getPlaybookIconElement((selectedPlaybook as any).icon || 'package', 'h-5 w-5')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold mb-1">{selectedPlaybook.name}</h3>
                    <p className="text-xs text-muted-foreground">{(selectedPlaybook as any).description}</p>
                  </div>
                </div>
              </Card>
            )}
            
            {/* Workspace List */}
            <div>
              <p className="text-sm font-medium mb-2">Select Business Unit:</p>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {!allWorkspaces || allWorkspaces.length === 0 ? (
                  <Card className="p-4 text-center">
                    <p className="text-sm text-muted-foreground">
                      No Business Units found. Create one first to enable playbooks.
                    </p>
                  </Card>
                ) : (
                  allWorkspaces?.map((workspace) => (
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
    </nav>
  );
}

/**
 * LeftNav component with error boundary wrapper
 * Handles navigation rendering with robust error handling
 */
export function LeftNav(props: { collapsed?: boolean }) {
  return (
    <LeftNavErrorBoundary>
      <LeftNavInner {...props} />
    </LeftNavErrorBoundary>
  );
}

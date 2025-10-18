'use client';

import { Button, getPlaybookIconElement, getPlaybookColors, getAccountModuleIcon, getModuleInfo } from '@synteraiq/design-system';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { usePathname, useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';
import { useWorkspacePlaybooks, useAccountPlaybooks } from '@/src/hooks/usePlaybooks';
import { useWorkspacesCache } from '@/src/hooks/useWorkspacesCache';
import { useMemo, useEffect, useCallback } from 'react';
import { useAuth } from '@/src/providers/AuthContext';
import type { PlaybookSubModule, Playbook } from '@/src/types/playbook';

// Import new hooks
import { useActiveNavState } from './hooks/useActiveNavState';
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
  const { getWorkspaceBySlug, isLoading: workspacesCacheLoading, error: workspacesCacheError } = useWorkspacesCache();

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

  // Use persisted nav state hook
  const { expandedPlaybooks, togglePlaybook, expandPlaybook, isExpanded } = usePersistedNavState();
  
  // Playbook click handler - toggle expansion to show sub-modules
  const handlePlaybookClick = (playbook: any, href: string) => {
    if (playbook) {
      // Toggle expansion to show/hide sub-modules
      togglePlaybook(playbook.slug);
    } else {
      // If no playbook object (shouldn't happen), navigate directly
      router.push(href);
    }
  };
  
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
  
  // Helper: Get sub-modules for a playbook (use backend-provided labels)
  const getPlaybookSubModules = useCallback((playbook: any): PlaybookSubModule[] => {
    return playbook.navigation?.sub_modules || [];
  }, []);
  
  // Auto-expand playbook if we're currently inside it
  useEffect(() => {
    playbooks.forEach((pb: Playbook) => {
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
      className="flex flex-col gap-1 pl-2 pr-2 py-2" 
      aria-label="Main navigation"
      role="navigation"
    >
      {!isInsideBU ? (
        // Show Account navigation
        <>
          {!collapsed && (
            <div 
              className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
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
              <div className="my-3 border-t border-border/60" />
              {!collapsed && (
                <div className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Playbooks</div>
              )}
              {standardProducts.length === 0 && !playbooksLoading && (
                <NoPlaybooksMessage />
              )}
              {standardProducts.map((item) => {
                const playbook = item.playbook;
                const active = isPlaybookActive(item.href);
                const expanded = playbook && isExpanded(playbook.slug);
                const subModules = playbook ? getPlaybookSubModules(playbook) : [];
                const hasSubModules = subModules.length > 0;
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
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r" style={{ backgroundColor: `${playbookColors.hex}20` }} />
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
                        className={`flex-1 h-7 px-2 justify-start text-xs ${active && !expanded ? '' : 'hover:bg-primary/5'}`}
                        onClick={() => {
                          if (playbook) {
                            handlePlaybookClick(playbook, item.href);
                          } else {
                            router.push(item.href);
                          }
                        }}
                        title={item.fullLabel}
                      >
                        <span className="mr-2 inline-flex items-center shrink-0" style={expanded || !active ? { color: playbookColors.hex } : {}}>
                          {getPlaybookIconElement(item.iconName, 'h-3.5 w-3.5')}
                        </span>
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </Button>
                    </div>
                    
                    {/* Sub-Modules (when expanded) */}
                    {expanded && hasSubModules && !collapsed && (
                      <div className="ml-6 mt-1 space-y-0.5 animate-in slide-in-from-top-2 fade-in duration-200">
                        {subModules.map((subModule: PlaybookSubModule) => {
                          const subModuleHref = `/${slug}${subModule.route}`;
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
            </>
          )}
        </>
      ) : (
        // Show workspace/business unit navigation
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
              className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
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
          <div className="my-3 border-t border-border/60" aria-hidden="true" />
          {!collapsed && (
            <div 
              className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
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
            // Show sub-modules at both account and BU level
            const subModules = playbook ? getPlaybookSubModules(playbook) : [];
            const hasSubModules = subModules.length > 0;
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
                    {subModules.map((subModule: PlaybookSubModule) => {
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

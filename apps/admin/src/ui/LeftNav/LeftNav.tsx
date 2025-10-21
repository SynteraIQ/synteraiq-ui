'use client';

import { Button, getPlaybookIconElement, getPlaybookColors, getAccountModuleIcon, getModuleInfo, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@synteraiq/design-system';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { usePathname, useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';
import { useWorkspacePlaybooks, useAccountPlaybooks } from '@/src/hooks/usePlaybooks';
import { useWorkspacesCache } from '@/src/hooks/useWorkspacesCache';
import { useWorkspaces } from '@/src/features/workspace/hooks/useWorkspaces';
import { useMemo, useEffect, useCallback, useState } from 'react';
import { useAuth } from '@/src/providers/AuthContext';
import { User, LogOut, ChevronDown, Building2 } from 'lucide-react';
import type { Playbook } from '@/src/types/playbook';

// Import new hooks
import { useActiveNavState } from './hooks/useActiveNavState';
import { useNavItems } from './hooks/useNavItems';

// Import new components
import { NavSkeleton } from './components/NavSkeleton';
import { NavError } from './components/NavError';
import { NoPlaybooksMessage } from './components/NoPlaybooksMessage';
import { LeftNavErrorBoundary } from './components/LeftNavErrorBoundary';

// Import utilities
import { getHoverClass, getFocusClass } from './utils/animations';

function LeftNavInner() {
  const { hasPermissions } = usePermissions();
  const pathname = usePathname();
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const { workspacePlural, workspaceSingular } = useWorkspaceTerminology();
  const { user, logout, isAzureAuthenticated, isBackendAuthenticated } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Get account name from pathname
  const accountName = pathname?.split('/')[1] || 'synteraiq';
  const accountDisplayName = accountName
    .split('-')
    .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  // Logout handler
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      console.log('[LeftNav] Starting logout...', { 
        isAzureAuthenticated, 
        isBackendAuthenticated,
        user: user?.email 
      });
      sessionStorage.setItem('backend_auth_required', 'false');
      
      await logout();
      // logout() handles its own redirect to sign-in page
      
    } catch (error) {
      console.error('[LeftNav] Logout error:', error);
      
      // Fallback: redirect to signin page
      router.push('/auth/signin?message=Logout failed. Please try again.');
      setIsLoggingOut(false);
    }
  };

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

  // Fetch real workspaces from API
  const { data: workspacesData, isLoading: workspacesLoading } = useWorkspaces({ 
    page: 1, 
    page_size: 100, // Get all workspaces for the switcher
    is_active: true 
  });
  const workspaces = workspacesData?.items || [];

  // Use centralized workspace cache for slug lookup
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

  // Playbook click handler - navigate to landing page (AI Insights)
  const handlePlaybookClick = (playbook: any, href: string) => {
    // Navigate to the playbook landing page (AI Insights)
    router.push(href);
  };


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
      className="flex flex-col gap-1 px-2 py-3 h-full sticky top-0"
      aria-label="Main navigation"
      role="navigation"
    >
      {!isInsideBU ? (
        // Show Linear-style navigation
        <>
          {/* Workspace Switcher Section - Everything inside */}
          <div className="my-3">
            {/* Prominent Workspace Switcher Button - Functional Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 px-2 justify-between text-sm font-semibold w-full hover:bg-muted/50 mb-1"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                      {accountDisplayName.charAt(0)}
                    </div>
                    <div className="flex flex-col items-start">
                      <span className="text-foreground text-sm font-medium leading-tight">{accountDisplayName}</span>
                      <span className="text-[10px] text-muted-foreground leading-tight">Account</span>
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                {/* Account Level (Current) */}
                <DropdownMenuItem
                  className="flex items-center gap-2.5 p-3 bg-muted/50"
                  disabled
                >
                  <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                    {accountDisplayName.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{accountDisplayName}</div>
                    <div className="text-xs text-muted-foreground">Current (Account Level)</div>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {/* Workspaces List */}
                {workspaces.map((workspace) => (
                  <DropdownMenuItem
                    key={workspace.id}
                    onClick={() => router.push(`/${slug}/account/workspaces/${workspace.slug}`)}
                    className="flex items-center gap-2.5 p-3"
                  >
                    <div className="w-6 h-6 rounded-md bg-blue-500/10 flex items-center justify-center text-blue-600 font-bold text-xs">
                      {workspace.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{workspace.name}</div>
                    </div>
                  </DropdownMenuItem>
                ))}

                <DropdownMenuSeparator />

                {/* Manage Workspaces Link */}
                <DropdownMenuItem
                  onClick={() => router.push(`/${slug}/account/workspaces`)}
                  className="p-3 text-muted-foreground"
                >
                  Manage Workspaces
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* All Items under Workspace - Indented */}
            <div className="pl-3 space-y-0.5">
              {/* Dashboard first */}
              {accountItems.filter(item => item.key === 'overview').map((item) => {
                const active = isExactMatch(item.href);
                const moduleInfo = getModuleInfo(item.moduleId);
                
                return (
                  <div key={item.key} className="relative">
                    <Button
                      variant={active ? 'default' : 'ghost'}
                      size="sm"
                      className={`h-7 px-2 justify-start text-xs w-full ${active ? '' : 'hover:bg-primary/5'}`}
                      onClick={() => router.push(item.href)}
                    >
                      <span className="mr-2 inline-flex items-center">
                        {getAccountModuleIcon(item.moduleId, `h-3.5 w-3.5 ${active ? '' : moduleInfo.iconColor}`)}
                      </span>
                      {item.label}
                    </Button>
                  </div>
                );
              })}
              
              {/* Then other account items */}
              {accountItems.filter(item => item.key !== 'overview').map((item) => {
                const active = isPrefixMatch(item.href);
                const moduleInfo = getModuleInfo(item.moduleId);
                
                return (
                  <div key={item.key} className="relative">
                    <Button
                      variant={active ? 'default' : 'ghost'}
                      size="sm"
                      className={`h-7 px-2 justify-start text-xs w-full ${active ? '' : 'hover:bg-primary/5'}`}
                      onClick={() => router.push(item.href)}
                    >
                      <span className="mr-2 inline-flex items-center">
                        {getAccountModuleIcon(item.moduleId, `h-3.5 w-3.5 ${active ? '' : moduleInfo.iconColor}`)}
                      </span>
                      {item.label}
                    </Button>
                  </div>
                );
              })}
            
              {/* Playbooks within GMR section - Indented */}
              {isAccountLevel && (
                <>
                  <div className="my-2 border-t border-border/60" />
                  {standardProducts.length === 0 && !playbooksLoading && (
                    <NoPlaybooksMessage />
                  )}
                  {standardProducts.map((item) => {
                    const playbook = item.playbook;
                    const active = isPlaybookActive(item.href);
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
                          title={item.fullLabel}
                        >
                          <span className="mr-2 inline-flex items-center shrink-0" style={active ? {} : { color: playbookColors.hex }}>
                            {getPlaybookIconElement(item.iconName, 'h-3.5 w-3.5')}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </Button>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </div>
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
            Back to Account
          </Button>
          
          {/* Prominent Workspace Switcher Button */}
          <Button
            variant="ghost"
            size="sm"
            className="h-9 px-2 justify-between text-sm font-semibold w-full hover:bg-muted/50 mb-1"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md bg-blue-500/10 flex items-center justify-center text-blue-600 font-bold text-sm">
                {currentWorkspace?.name?.charAt(0) || 'W'}
              </div>
              <div className="flex flex-col items-start">
                <span className="text-foreground text-sm font-medium leading-tight">{currentWorkspace?.name || 'Workspace'}</span>
                <span className="text-[10px] text-muted-foreground leading-tight">Workspace</span>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 opacity-60" />
          </Button>
          
          {/* Workspace Management Items - Indented */}
          <div className="pl-3 space-y-0.5">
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
                  {item.label}
                </Button>
              </div>
            );
            })}
            
            {/* Separator for Playbooks */}
            <div className="my-2 border-t border-border/60" aria-hidden="true" />
            
            {/* Empty state for no playbooks */}
            {standardProducts.length === 0 && customPlaybooks.length === 0 && !playbooksLoading && (
              <NoPlaybooksMessage />
            )}
            
            {/* Standard Playbooks (Simple) - Indented */}
            {standardProducts.map((item) => {
            const playbook = item.playbook;
            const active = isPlaybookActive(item.href);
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
                    title={item.fullLabel}
                  >
                  <span className="mr-2 inline-flex items-center shrink-0" style={active ? {} : { color: playbookColors.hex }}>
                      {getPlaybookIconElement(item.iconName, 'h-3.5 w-3.5')}
                    </span>
                      <span className="truncate">{item.label}</span>
                        </Button>
              </div>
            );
          })}
          
          {/* Separator between standard and custom playbooks */}
          {customPlaybooks.length > 0 && (
            <>
              <div className="my-2 border-t border-border/40" aria-hidden="true" />
              {customPlaybooks.length > 0 && (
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
                    <span className="truncate">{item.label}</span>
                </Button>
              </div>
            );
            })}
          </div>
        </>
      )}

      {/* User at absolute bottom (ChatGPT-style) */}
      <div className="mt-auto border-t border-border/60 pt-2 pb-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 px-2 justify-start text-sm w-full hover:bg-muted"
              disabled={isLoggingOut}
            >
              <div className="flex items-center gap-2 w-full">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-3 h-3 text-primary" />
                </div>
                <span className="truncate text-sm font-medium">
                  {user?.first_name || 'User'}
                </span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem onClick={() => router.push('/profile')}>
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            
            {/* Switch Workspace - Alternative access */}
            <DropdownMenuItem onClick={() => router.push(`/${slug}/account/workspaces`)}>
              <Building2 className="mr-2 h-4 w-4" />
              <span>Switch workspace</span>
              <span className="ml-auto text-xs text-muted-foreground">O+W</span>
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} disabled={isLoggingOut}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}

/**
 * LeftNav component with error boundary wrapper
 * Handles navigation rendering with robust error handling
 */
export function LeftNav() {
  return (
    <LeftNavErrorBoundary>
      <LeftNavInner />
    </LeftNavErrorBoundary>
  );
}

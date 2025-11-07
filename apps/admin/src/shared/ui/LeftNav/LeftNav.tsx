'use client';

import React, { useMemo, useEffect, useCallback, useState } from 'react';
import { Button, getPlaybookIconElement, getPlaybookColors, getAccountModuleIcon, getModuleInfo, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@synteraiq/design-system';
import { usePermissions } from '@/src/features/shared/compliance/hooks/use-permissions';
import { usePathname, useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/shared/providers/SlugContext';
import { useWorkspaceTerminology } from '@/src/shared/hooks/useWorkspaceTerminology';
import { useWorkspacePlaybooks, useAccountPlaybooks } from '@/src/shared/hooks/usePlaybooks';
import { useWorkspacesCache } from '@/src/shared/hooks/useWorkspacesCache';
import { useAuth } from '@/src/shared/providers/AuthContext';
import { User, LogOut, ChevronDown, ChevronRight, Building2, AlertCircle, Zap, Puzzle, Shield, BookOpen, Sparkles, Layers, GitBranch, PlayCircle, Bot, FileText, CheckCircle, Folder, MessageCircle, Upload, ArrowRightLeft } from 'lucide-react';
import type { Playbook } from '@/src/types/playbook';

// Import new hooks
import { useActiveNavState } from './hooks/useActiveNavState';
import { useNavItems } from './hooks/useNavItems';
import { useSmartRouting } from './hooks/useSmartRouting';
import { useCollapsibleSections } from './hooks/useCollapsibleSections';

// Import new components
import { NavSkeleton } from './components/NavSkeleton';
import { NavError } from './components/NavError';
import { NoPlaybooksMessage } from './components/NoPlaybooksMessage';
import { LeftNavErrorBoundary } from './components/LeftNavErrorBoundary';

// Import utilities
import { getHoverClass, getFocusClass } from './utils/animations';
import { getPlaybookSubMenuTabs } from '@/src/config/playbook-navigation';

function LeftNavInner() {
  const { hasPermissions } = usePermissions();
  const pathname = usePathname();
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const { workspacePlural, workspaceSingular } = useWorkspaceTerminology();
  const { user, logout, isAzureAuthenticated, isBackendAuthenticated } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Collapsible sections state
  const { isCollapsed, toggleSection } = useCollapsibleSections();

  // Helper to get section icon with colors
  const getSectionIcon = (sectionId: string) => {
    const icons: Record<string, React.JSX.Element> = {
      'ai-automation': <Zap className="h-3 w-3 text-amber-500" />,
      'ai-integrations': <Puzzle className="h-3 w-3 text-blue-500" />,
      'ai-governance': <Shield className="h-3 w-3 text-emerald-500" />,
      'ai-playbooks': <Layers className="h-3 w-3 text-purple-500" />,
    };
    return icons[sectionId] || null;
  };

  // Helper to get colored icon for navigation items
  const getNavItemIcon = (itemKey: string, active: boolean) => {
    const iconMap: Record<string, { icon: React.JSX.Element; activeIcon: React.JSX.Element }> = {
      'overview': {
        icon: <Sparkles className="h-3.5 w-3.5 text-violet-500" />,
        activeIcon: <Sparkles className="h-3.5 w-3.5" />
      },
      'manage-assistants': {
        icon: <Bot className="h-3.5 w-3.5 text-cyan-500" />,
        activeIcon: <Bot className="h-3.5 w-3.5" />
      },
      'playbooks': {
        icon: <Layers className="h-3.5 w-3.5 text-purple-500" />,
        activeIcon: <Layers className="h-3.5 w-3.5" />
      },
      'workflows': {
        icon: <GitBranch className="h-3.5 w-3.5 text-blue-500" />,
        activeIcon: <GitBranch className="h-3.5 w-3.5" />
      },
      'workflow-runs': {
        icon: <PlayCircle className="h-3.5 w-3.5 text-green-500" />,
        activeIcon: <PlayCircle className="h-3.5 w-3.5" />
      },
    };

    const iconConfig = iconMap[itemKey];
    if (!iconConfig) return null;

    return active ? iconConfig.activeIcon : iconConfig.icon;
  };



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
      router.push(`/${slug}`);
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

  // Use smart routing hook for playbook navigation
  const {
    selectedPlaybook,
    showEnablePrompt,
    handlePlaybookClick,
    handleClose,
  } = useSmartRouting(slug, isAccountLevel);

  // Use nav items hook
  const { accountItems, accountSections, workspaceManagementItems, standardProducts, customPlaybooks } = useNavItems({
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
      className="flex flex-col gap-1 px-2 h-full sticky top-0"
      aria-label="Main navigation"
      role="navigation"
    >
      {!isInsideBU ? (
        // Show Linear-style navigation
        <>
          {/* Grouped Navigation Sections (Linear Style with Collapsible) */}
          <div className="pt-2">
            {accountSections.map((section, sectionIndex) => {
              const sectionId = section.heading?.toLowerCase().replace(/\s+/g, '-') || `section-${sectionIndex}`;
              const collapsed = section.heading ? isCollapsed(sectionId) : false;
              const canCollapse = !!section.heading; // Only sections with headings can collapse

              return (
                <div key={sectionIndex}>
                  {/* Section Heading - Clickable if has heading */}
                  {section.heading ? (
                    <button
                      onClick={() => toggleSection(sectionId)}
                      className={`w-full px-2 py-1.5 mb-1 flex items-center gap-1.5 hover:bg-muted/30 rounded-md transition-colors group ${sectionIndex === 0 ? 'mt-0' : 'mt-3'}`}
                      aria-expanded={!collapsed}
                      aria-controls={`section-${sectionId}`}
                    >
                      <ChevronRight
                        className={`h-3 w-3 text-muted-foreground/40 transition-transform duration-200 ${collapsed ? '' : 'rotate-90'}`}
                      />
                      {getSectionIcon(sectionId)}
                      <h3 className="text-[10px] font-semibold tracking-wider text-muted-foreground/60 uppercase group-hover:text-muted-foreground/80">
                        {section.heading}
                      </h3>
                    </button>
                  ) : (
                    // Sections without heading (like Core) - no collapse functionality
                    <div className="px-2 py-1 mt-0 mb-1" />
                  )}

                  {/* Section Items - Collapsible */}
                  {!collapsed && (
                    <div
                      id={`section-${sectionId}`}
                      className={`space-y-0.5 ${sectionIndex > 0 && !section.heading ? 'mt-4' : ''}`}
                    >
                      {section.items.map((item: any) => {
                        // Use exact match for overview and manage-assistants, prefix match for others
                        const active = (item.key === 'overview' || item.key === 'manage-assistants')
                          ? isExactMatch(item.href)
                          : isPrefixMatch(item.href);
                        const moduleInfo = getModuleInfo(item.moduleId);
                        const coloredIcon = getNavItemIcon(item.key, active);

                        return (
                          <div key={item.key} className="relative">
                            <Button
                              variant={active ? 'default' : 'ghost'}
                              size="sm"
                              className={`h-7 px-2 justify-start text-xs w-full ${active ? '' : 'hover:bg-primary/5'}`}
                              onClick={() => router.push(item.href)}
                            >
                              <span className="mr-2 inline-flex items-center">
                                {coloredIcon || getAccountModuleIcon(item.moduleId, `h-3.5 w-3.5 ${active ? '' : moduleInfo.iconColor}`)}
                              </span>
                              {item.label}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Separator after section (except last) */}
                  {sectionIndex < accountSections.length - 1 && (
                    <div className="my-2 border-t border-border/40" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Playbooks at the end of account level - After all account items */}
          {isAccountLevel && (
            <div className="space-y-0.5">
              {/* Only show AI ASSISTANTS section if playbooks actually exist (not just loading) */}
              {(standardProducts.length > 0 || customPlaybooks.length > 0) && (
                <>
                  <div className="my-2 border-t border-border/60" />

                  {/* AI ASSISTANTS Section Header - Collapsible */}
                  <button
                    onClick={() => toggleSection('ai-playbooks')}
                    className="w-full px-2 py-1.5 mb-1 flex items-center gap-1.5 hover:bg-muted/30 rounded-md transition-colors group"
                    aria-expanded={!isCollapsed('ai-playbooks')}
                    aria-controls="section-ai-playbooks"
                  >
                    <ChevronRight
                      className={`h-3 w-3 text-muted-foreground/40 transition-transform duration-200 ${isCollapsed('ai-playbooks') ? '' : 'rotate-90'}`}
                    />
                    {getSectionIcon('ai-playbooks')}
                    <h3 className="text-[10px] font-semibold tracking-wider text-muted-foreground/60 uppercase group-hover:text-muted-foreground/80">
                      AI ASSISTANTS
                    </h3>
                  </button>

                  {/* Playbooks Items - Collapsible */}
                  {!isCollapsed('ai-playbooks') && (
                    <div id="section-ai-playbooks">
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

                            {/* Playbook Button - Simple, no expansion */}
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
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </>
      ) : (
        // Show workspace/business unit navigation
        <>
          {/* Back to Account button */}
          <Button
            variant="ghost"
            size="sm"
            className={`h-7 px-2 justify-start text-xs hover:bg-primary/5 mb-2 mt-2 ${getFocusClass()} ${getHoverClass(false)}`}
            onClick={() => router.push(`/${slug}`)}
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
      <div className="mt-auto border-t border-border/60 pt-1.5 pb-1.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 justify-start text-sm w-full hover:bg-muted"
              disabled={isLoggingOut}
            >
              <div className="flex items-center gap-1.5 w-full">
                <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-2.5 h-2.5 text-primary" />
                </div>
                <span className="truncate text-xs font-medium">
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
            
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} disabled={isLoggingOut}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Enable Prompt Dialog */}
      <Dialog open={showEnablePrompt} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
                <AlertCircle className="h-5 w-5 text-amber-600" />
              </div>
              <DialogTitle>Playbook Not Enabled</DialogTitle>
            </div>
            <DialogDescription className="pt-3">
              <strong>{selectedPlaybook?.name || 'This playbook'}</strong> needs to be enabled in at least one workspace before you can access it.
              <br /><br />
              Please enable it in a workspace first, or contact your administrator.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={handleClose} variant="outline">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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

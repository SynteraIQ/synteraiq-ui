'use client';

import React, { useEffect, useState } from 'react';
import { Button, getPlaybookIconElement, getPlaybookColors, getAccountModuleIcon, getModuleInfo, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@synteraiq/design-system';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { usePathname, useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { useAccountPlaybooks } from '@/src/features/platform/playbooks/hooks/usePlaybooks';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { ChevronRight, AlertCircle, Zap, Puzzle, Shield, Layers, GitBranch, PlayCircle } from 'lucide-react';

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

function LeftNavInner() {
  const { hasPermissions } = usePermissions();
  const pathname = usePathname();
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const { user, logout } = useAuth();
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
      console.log('[LeftNav] Starting logout...', { user: user?.email });
      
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
    isPlaybookActive,
    isPrefixMatch,
  } = useActiveNavState(pathname);

  // Handover: no workspace-scoped routes — redirect old /workspaces/... URLs to account home
  useEffect(() => {
    if (pathname?.includes('/workspaces/')) {
      router.replace(`/${slug}`);
    }
  }, [pathname, slug, router]);

  const {
    playbooks: accountPlaybooks,
    loading: accountPlaybooksLoading,
    error: accountPlaybooksError,
  } = useAccountPlaybooks(isAccountLevel ? user?.account_id : undefined);

  const playbooks = accountPlaybooks;
  const playbooksLoading = accountPlaybooksLoading;
  const playbooksError = accountPlaybooksError;

  // Use smart routing hook for playbook navigation
  const {
    selectedPlaybook,
    showEnablePrompt,
    handlePlaybookClick,
    handleClose,
  } = useSmartRouting(slug, isAccountLevel);

  // Use nav items hook
  const { accountSections, standardProducts, customPlaybooks } = useNavItems({
    slug,
    playbooks,
    playbooksLoading,
    hasPermissions,
  });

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
      className="flex flex-col gap-4 px-2 pt-4 pb-4 h-full sticky top-0"
      aria-label="Main navigation"
      role="navigation"
    >
      <>
          {/* Grouped Navigation Sections (Linear Style with Collapsible) */}
          <div>
            {accountSections.map((section, sectionIndex) => {
              const sectionId = section.heading?.toLowerCase().replace(/\s+/g, '-') || `section-${sectionIndex}`;
              const collapsed = section.heading ? isCollapsed(sectionId) : false;
              const canCollapse = !!section.heading; // Only sections with headings can collapse

              return (
                <div key={sectionIndex}>
                  {/* Separator before section (except first) - Linear style: subtle */}
                  {sectionIndex > 0 && (
                    <div className="my-3 border-t border-border/20" />
                  )}

                  {/* Section Heading - Clickable if has heading */}
                  {section.heading ? (
                    <button
                      onClick={() => toggleSection(sectionId)}
                      className="w-full px-2 py-2 mb-1.5 flex items-center gap-1.5 hover:bg-muted/20 rounded-lg transition-colors group"
                      aria-expanded={!collapsed}
                      aria-controls={`section-${sectionId}`}
                    >
                      <ChevronRight
                        className={`h-3 w-3 text-muted-foreground/30 transition-transform duration-200 ${collapsed ? '' : 'rotate-90'}`}
                      />
                      {getSectionIcon(sectionId)}
                      <h3 className="text-[10px] font-semibold tracking-wider text-muted-foreground/50 uppercase group-hover:text-muted-foreground/70">
                        {section.heading}
                      </h3>
                    </button>
                  ) : (
                    // Sections without heading (like Core) - no collapse functionality
                    <div className="px-2 py-2 mb-1.5" />
                  )}

                  {/* Section Items - Collapsible */}
                  {!collapsed && (
                    <div
                      id={`section-${sectionId}`}
                      className="space-y-1"
                    >
                      {section.items.map((item: any) => {
                        const active = isPrefixMatch(item.href);
                        const moduleInfo = getModuleInfo(item.moduleId);
                        const coloredIcon = getNavItemIcon(item.key, active);

                        return (
                          <div key={item.key} className="relative">
                            <Button
                              variant={active ? 'default' : 'ghost'}
                              size="sm"
                              className={`h-7 px-2 justify-start text-xs w-full rounded-lg ${active ? 'bg-accent hover:bg-accent/90 text-accent-foreground font-semibold border-l-2 border-accent' : 'hover:bg-muted/40'}`}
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
                </div>
              );
            })}
          </div>

          {/* Playbooks at the end of account level - After all account items */}
          {isAccountLevel && (
            <div className="space-y-1">
              {/* Only show AI ASSISTANTS section if playbooks actually exist (not just loading) */}
              {(standardProducts.length > 0 || customPlaybooks.length > 0) && (
                <>
                  <div className="my-3 border-t border-border/20" />

                  {/* AI ASSISTANTS Section Header - Collapsible */}
                  <button
                    onClick={() => toggleSection('ai-playbooks')}
                    className="w-full px-2 py-2 mb-1.5 flex items-center gap-1.5 hover:bg-muted/20 rounded-lg transition-colors group"
                    aria-expanded={!isCollapsed('ai-playbooks')}
                    aria-controls="section-ai-playbooks"
                  >
                    <ChevronRight
                      className={`h-3 w-3 text-muted-foreground/30 transition-transform duration-200 ${isCollapsed('ai-playbooks') ? '' : 'rotate-90'}`}
                    />
                    {getSectionIcon('ai-playbooks')}
                    <h3 className="text-[10px] font-semibold tracking-wider text-muted-foreground/50 uppercase group-hover:text-muted-foreground/70">
                      AI ASSISTANTS
                    </h3>
                  </button>

                  {/* Playbooks Items - Collapsible */}
                  {!isCollapsed('ai-playbooks') && (
                    <div id="section-ai-playbooks" className="space-y-1">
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
                              className={`h-7 px-2 justify-start text-xs w-full rounded-lg ${active ? '' : 'hover:bg-muted/40'}`}
                              style={active ? { backgroundColor: `${playbookColors.hex}15`, color: playbookColors.hex } : {}}
                              onClick={() => {
                                if (playbook) {
                                  handlePlaybookClick(playbook, item.href);
                                } else {
                                  router.push(item.href);
                                }
                              }}
                              title={item.fullLabel}
                            >
                              <span className="mr-2 inline-flex items-center shrink-0" style={{ color: playbookColors.hex }}>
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

      {/* User profile moved to top bar */}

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
              <strong>{selectedPlaybook?.name || 'This playbook'}</strong> is not available for your account.
              <br /><br />
              Contact your administrator to enable this playbook.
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

'use client';

import React, { useMemo, useEffect, useCallback, useState } from 'react';
import { Button, getPlaybookIconElement, getPlaybookColors, getAccountModuleIcon, getModuleInfo, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@synteraiq/design-system';
import { usePathname, useRouter } from 'next/navigation';
import {
  useWorkspaceSlug,
  useWorkspacePermissionsAdapter,
  useWorkspaceTerminologyAdapter,
  useWorkspaceAuth,
  useWorkspacePlaybooksAdapter,
  useAccountPlaybooksAdapter,
  useWorkspacesCacheAdapter,
} from './workspace-adapters';
import { User, LogOut, ChevronDown, ChevronRight, Building2, AlertCircle, Zap, Puzzle, Shield, BookOpen, Sparkles, Layers, GitBranch, PlayCircle, Bot, FileText, CheckCircle, Folder, MessageCircle, Upload, ArrowRightLeft, Search } from 'lucide-react';
import type { Playbook } from '@/src/features/platform/playbooks/model/playbook';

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
import { ConversationHistory } from '../ConversationHistory';

// Import utilities
import { getHoverClass, getFocusClass } from './utils/animations';

interface LeftNavInnerProps {
  conversations?: Array<{
    id: string;
    title: string;
    timestamp: string;
    messageCount?: number;
  }>;
  currentConversationId?: string;
  onSelectConversation?: (conversation: any) => void;
  onDeleteConversation?: (conversationId: string) => void;
  isLoadingConversations?: boolean;
}

function LeftNavInner({
  conversations = [],
  currentConversationId,
  onSelectConversation,
  onDeleteConversation,
  isLoadingConversations = false,
}: LeftNavInnerProps) {
  const { hasPermissions } = useWorkspacePermissionsAdapter();
  const pathname = usePathname();
  const router = useRouter();
  const { slug } = useWorkspaceSlug();
  const { workspacePlural, workspaceSingular } = useWorkspaceTerminologyAdapter();
  const { user, logout, isAzureAuthenticated, isBackendAuthenticated } = useWorkspaceAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Collapsible sections state
  const { isCollapsed, toggleSection } = useCollapsibleSections();

  // Helper to get section icon with colors
  const getSectionIcon = (sectionId: string) => {
    const icons: Record<string, React.JSX.Element> = {
      'automation': <Zap className="h-3 w-3 text-amber-500" />,
      'organization': <Building2 className="h-3 w-3 text-blue-500" />,
      'governance': <Shield className="h-3 w-3 text-emerald-500" />,
      'integrations': <Puzzle className="h-3 w-3 text-indigo-500" />,
      'ai-assistants': <Layers className="h-3 w-3 text-purple-500" />,
      'ai-playbooks': <Layers className="h-3 w-3 text-purple-500" />,
      // Legacy mappings
      'apps': <Puzzle className="h-3 w-3 text-blue-500" />,
      'assistants': <Layers className="h-3 w-3 text-purple-500" />,
      'ai-automation': <Zap className="h-3 w-3 text-amber-500" />,
      'ai-integrations': <Puzzle className="h-3 w-3 text-blue-500" />,
      'ai-governance': <Shield className="h-3 w-3 text-emerald-500" />,
    };
    return icons[sectionId] || null;
  };

  // Helper to get colored icon for navigation items
  const getNavItemIcon = (itemKey: string, active: boolean) => {
    const iconMap: Record<string, { icon: React.JSX.Element; activeIcon: React.JSX.Element }> = {
      'new-chat': {
        icon: <MessageCircle className="h-3.5 w-3.5 text-blue-500" />,
        activeIcon: <MessageCircle className="h-3.5 w-3.5" />
      },
      'search-chat': {
        icon: <Search className="h-3.5 w-3.5 text-gray-500" />,
        activeIcon: <Search className="h-3.5 w-3.5" />
      },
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
      
      // Fallback: redirect to login page
      router.push('/auth/login?message=Logout failed. Please try again.');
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
  const { getWorkspaceBySlug, isLoading: workspacesCacheLoading, error: workspacesCacheError } = useWorkspacesCacheAdapter();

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
  } = useWorkspacePlaybooksAdapter();

  const {
    playbooks: accountPlaybooks,
    loading: accountPlaybooksLoading,
    error: accountPlaybooksError,
  } = useAccountPlaybooksAdapter();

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
      className="flex flex-col gap-1 px-2 h-full bg-sidebar overflow-y-auto"
      aria-label="Main navigation"
      role="navigation"
    >
      {!isInsideBU ? (
        // Show Linear-style navigation
        <>
          {/* Flattened Navigation Items (no sections) */}
          <div className="pt-0 space-y-0.5">
            {accountSections.flatMap(section => section.items).map((item: any, index: number) => {
              // Handle collapsible "Assistants" menu
              if (item.key === 'assistants' && item.isCollapsible) {
                const assistantsCollapsed = isCollapsed('assistants');
                return (
                  <div key={item.key}>
                    <div className="my-1.5 border-t border-border/20" />
                    <button
                      onClick={() => toggleSection('assistants')}
                      className="w-full px-2 py-1.5 mb-1 flex items-center gap-1.5 hover:bg-muted/20 rounded-lg transition-colors group"
                      aria-expanded={!assistantsCollapsed}
                    >
                      <ChevronRight
                        className={`h-3 w-3 text-muted-foreground/30 transition-transform duration-200 ${assistantsCollapsed ? '' : 'rotate-90'}`}
                      />
                      <span className="text-xs text-foreground">{item.label}</span>
                    </button>
                    {!assistantsCollapsed && (
                      <div className="space-y-0.5">
                        {/* Show empty state if no playbooks */}
                        {standardProducts.length === 0 && customPlaybooks.length === 0 && !playbooksLoading && (
                          <NoPlaybooksMessage />
                        )}
                        {/* Show standard products */}
                        {standardProducts.map((playbookItem) => {
                          const playbook = playbookItem.playbook;
                          const active = isPlaybookActive(playbookItem.href);
                          const playbookColors = getPlaybookColors(playbookItem.playbookSlug);

                          return (
                            <div key={playbookItem.key} className="relative">
                              {/* Colored indicator for non-active playbooks */}
                              {!active && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r" style={{ backgroundColor: `${playbookColors.hex}20` }} />
                              )}

                              {/* Playbook Button */}
                              <Button
                                variant={active ? 'default' : 'ghost'}
                                size="sm"
                                className={`h-7 px-2 justify-start text-xs w-full rounded-lg ${active ? '' : 'hover:bg-muted/40'}`}
                                style={active ? { backgroundColor: `${playbookColors.hex}15`, color: playbookColors.hex } : {}}
                                onClick={() => {
                                  if (playbook) {
                                    handlePlaybookClick(playbook, playbookItem.href);
                                  } else {
                                    router.push(playbookItem.href);
                                  }
                                }}
                                title={playbookItem.fullLabel}
                              >
                                <span className="mr-2 inline-flex items-center shrink-0" style={{ color: playbookColors.hex }}>
                                  {getPlaybookIconElement(playbookItem.iconName, 'h-3.5 w-3.5')}
                                </span>
                                <span className="truncate">{playbookItem.label}</span>
                              </Button>
                            </div>
                          );
                        })}
                        {/* Show custom playbooks if any */}
                        {customPlaybooks.length > 0 && (
                          <>
                            <div className="my-2 border-t border-border/40" />
                            {customPlaybooks.map((playbookItem) => {
                              const active = isPlaybookActive(playbookItem.href);
                              const playbookColors = getPlaybookColors(playbookItem.playbookSlug);

                              return (
                                <div key={playbookItem.key} className="relative">
                                  {!active && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r" style={{ backgroundColor: `${playbookColors.hex}20` }} />
                                  )}
                                  <Button
                                    variant={active ? 'default' : 'ghost'}
                                    size="sm"
                                    className={`h-7 px-2 justify-start text-xs w-full rounded-lg ${active ? '' : 'hover:bg-muted/40'}`}
                                    style={active ? { backgroundColor: `${playbookColors.hex}15`, color: playbookColors.hex } : {}}
                                    onClick={() => router.push(playbookItem.href)}
                                    title={playbookItem.fullLabel}
                                  >
                                    <span className="mr-2 inline-flex items-center shrink-0" style={{ color: playbookColors.hex }}>
                                      {getPlaybookIconElement(playbookItem.iconName, 'h-3.5 w-3.5')}
                                    </span>
                                    <span className="truncate">{playbookItem.label}</span>
                                  </Button>
                                </div>
                              );
                            })}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              }

              // Handle collapsible "Chats" menu
              if (item.key === 'chats' && item.isCollapsible) {
                const chatsCollapsed = isCollapsed('chats');
                return (
                  <div key={item.key}>
                    <div className="my-1.5 border-t border-border/20" />
                    <button
                      onClick={() => toggleSection('chats')}
                      className="w-full px-2 py-1.5 mb-1 flex items-center gap-1.5 hover:bg-muted/20 rounded-lg transition-colors group"
                      aria-expanded={!chatsCollapsed}
                    >
                      <ChevronRight
                        className={`h-3 w-3 text-muted-foreground/30 transition-transform duration-200 ${chatsCollapsed ? '' : 'rotate-90'}`}
                      />
                      <span className="text-xs text-foreground">{item.label}</span>
                    </button>
                    {!chatsCollapsed && (
                      <div className="space-y-0.5">
                        <ConversationHistory
                          conversations={conversations}
                          currentConversationId={currentConversationId}
                          onSelectConversation={onSelectConversation}
                          onDeleteConversation={onDeleteConversation}
                          isLoading={isLoadingConversations}
                          collapsed={false}
                        />
                      </div>
                    )}
                  </div>
                );
              }

              // Regular navigation items
              // Use exact match for new-chat, prefix match for others
              const active = (item.key === 'new-chat')
                ? isExactMatch(item.href)
                : isPrefixMatch(item.href);
              const moduleInfo = getModuleInfo(item.moduleId);
              const coloredIcon = getNavItemIcon(item.key, active);

              // Add separator after "Search Chat" (first 2 items are New Chat and Search Chat)
              // Don't add separator before "Chats" as it handles its own separator
              const showSeparator = index === 1; // After Search Chat

              return (
                <div key={item.key}>
                  {showSeparator && (
                    <div className="my-1.5 border-t border-border/20" />
                  )}
                  <div className="relative">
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
                </div>
              );
            })}
          </div>
        </>
      ) : (
        // Show workspace/business unit navigation
        <>
          {/* Back to Account button */}
          <Button
            variant="ghost"
            size="sm"
            className={`h-7 px-2 justify-start text-xs hover:bg-primary/5 mb-2 mt-0 ${getFocusClass()} ${getHoverClass(false)}`}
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
interface LeftNavProps {
  conversations?: Array<{
    id: string;
    title: string;
    timestamp: string;
    messageCount?: number;
  }>;
  currentConversationId?: string;
  onSelectConversation?: (conversation: any) => void;
  onDeleteConversation?: (conversationId: string) => void;
  isLoadingConversations?: boolean;
}

export function LeftNav({
  conversations = [],
  currentConversationId,
  onSelectConversation,
  onDeleteConversation,
  isLoadingConversations = false,
}: LeftNavProps) {
  return (
    <LeftNavErrorBoundary>
      <LeftNavInner
        conversations={conversations}
        currentConversationId={currentConversationId}
        onSelectConversation={onSelectConversation}
        onDeleteConversation={onDeleteConversation}
        isLoadingConversations={isLoadingConversations}
      />
    </LeftNavErrorBoundary>
  );
}

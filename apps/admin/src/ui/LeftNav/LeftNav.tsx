'use client';

import { Button, getPlaybookIconElement, getAccountModuleColors, getPlaybookColors, getAccountModuleIcon, getModuleInfo } from '@synteraiq/design-system';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { usePathname, useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';
import { useWorkspacePlaybooks, useAccountPlaybooks } from '@/src/hooks/usePlaybooks';
import { useWorkspacesCache } from '@/src/hooks/useWorkspacesCache';
import { useMemo, useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/src/providers/AuthContext';
import { WorkspaceSelector } from '@/src/ui/WorkspaceSelector/WorkspaceSelector';
import { usePlaybookWorkspaces } from '@/src/hooks/usePlaybookWorkspaces';
import type { Playbook, PlaybookSubModule } from '@/src/types/playbook';

export function LeftNav({ collapsed = false }: { collapsed?: boolean }) {
  const { hasPermissions } = usePermissions();
  const pathname = usePathname();
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const { workspacePlural, workspaceSingular } = useWorkspaceTerminology();
  const { user } = useAuth();

  // Check if we're inside a Business Unit context
  const buMatch = pathname?.match(/\/account\/workspaces\/([^/]+)/);
  const currentBuSlug = buMatch && buMatch[1] ? buMatch[1] : '';
  const isInsideBU = !!currentBuSlug;

  // Check if we're at account level (not inside a workspace)
  const isAccountLevel = pathname?.includes('/account') && !isInsideBU;

  // Use centralized workspace cache
  const { getWorkspaceBySlug, isLoading: workspacesCacheLoading } = useWorkspacesCache();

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
  const { playbooks: workspacePlaybooks, loading: workspacePlaybooksLoading } = useWorkspacePlaybooks(
    isInsideBU ? currentWorkspaceId : undefined
  );
  const { playbooks: accountPlaybooks, loading: accountPlaybooksLoading } = useAccountPlaybooks(
    isAccountLevel ? user?.account_id : undefined
  );

  // Use the appropriate playbooks based on context
  const playbooks = isInsideBU ? workspacePlaybooks : accountPlaybooks;
  const playbooksLoading = isInsideBU ? workspacePlaybooksLoading : accountPlaybooksLoading;
  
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
  
  // Helper: Get sub-modules for a playbook
  const getPlaybookSubModules = useCallback((playbook: Playbook): PlaybookSubModule[] => {
    return playbook.navigation?.sub_modules || [];
  }, []);

  // State for workspace selector (smart navigation)
  const [selectedPlaybook, setSelectedPlaybook] = useState<{ id: string; name: string; slug: string; route_base?: string } | null>(null);
  const [showWorkspaceSelector, setShowWorkspaceSelector] = useState(false);
  
  // State for expanded playbooks (sub-module visibility)
  const [expandedPlaybooks, setExpandedPlaybooks] = useState<Set<string>>(new Set());

  // Fetch workspaces where selected playbook is enabled
  const { workspaces: enabledWorkspaces, loading: workspacesLoading } = usePlaybookWorkspaces(selectedPlaybook?.id);
  
  // Auto-expand playbook if we're currently inside it
  useEffect(() => {
    playbooks.forEach(pb => {
      const routeBase = pb.route_base || pb.slug;
      if (pathname?.includes(`/${routeBase}`)) {
        setExpandedPlaybooks(prev => new Set([...prev, pb.slug]));
      }
    });
  }, [pathname, playbooks]);

  // Smart navigation handler for account-level playbook clicks
  const handlePlaybookClick = useCallback(async (playbook: { id: string; name: string; slug: string; route_base?: string }, href: string) => {
    if (isAccountLevel) {
      // Set the playbook first to trigger workspace fetching
      setSelectedPlaybook(playbook);
      // The useEffect will handle navigation or showing the selector
    } else {
      // At workspace level: direct navigation
      router.push(href);
    }
  }, [isAccountLevel, router]);

  const handleWorkspaceSelected = useCallback((workspace: { slug: string }) => {
    if (selectedPlaybook) {
      const route = selectedPlaybook.route_base || selectedPlaybook.slug;
      router.push(`/${slug}/account/workspaces/${workspace.slug}/${route}`);
      setShowWorkspaceSelector(false);
      setSelectedPlaybook(null);
    }
  }, [selectedPlaybook, slug, router]);

  // Effect: Smart navigation - auto-navigate if only 1 workspace, show selector if multiple
  useEffect(() => {
    if (selectedPlaybook && enabledWorkspaces && !workspacesLoading) {
      if (enabledWorkspaces.length === 1) {
        // Only 1 workspace - navigate directly without showing dialog!
        const route = selectedPlaybook.route_base || selectedPlaybook.slug;
        router.push(`/${slug}/account/workspaces/${enabledWorkspaces[0].slug}/${route}`);
        setSelectedPlaybook(null);
      } else if (enabledWorkspaces.length > 1) {
        // Multiple workspaces - show selector dialog
        setShowWorkspaceSelector(true);
      }
      // If 0 workspaces, do nothing (playbook not enabled anywhere)
    }
  }, [selectedPlaybook, enabledWorkspaces, workspacesLoading, slug, router]);


  // Helper to get short nav name (IQ branding for products)
  const getNavName = (fullName: string, moduleId: string) => {
    const shortNames: Record<string, string> = {
      'AI CapEx Assistant': 'CapExIQ',
      'AI Field Engineer': 'FieldIQ',
      'AI Governed Knowledge': 'KnowledgeIQ',
      'KnowledgeIQ': 'KnowledgeIQ', // Handle already shortened names
    };
    return shortNames[fullName] || fullName;
  };

  // Account-level navigation (shown only when NOT inside a BU)
  const accountItems = [
    {
      key: 'overview',
      moduleId: 'overview',
      label: 'Overview',
      href: `/${slug}/account`,
    },
    {
      key: 'workspaces',
      moduleId: 'business-units',
      label: 'Business Units',
      href: `/${slug}/account/workspaces`,
      perm: PERMISSIONS.WORKSPACE.READ,
    },
    {
      key: 'users',
      moduleId: 'users',
      label: 'Users',
      href: `/${slug}/account/users`,
      perm: PERMISSIONS.USER.READ,
    },
    {
      key: 'roles',
      moduleId: 'roles',
      label: 'Roles',
      href: `/${slug}/account/roles`,
      perm: PERMISSIONS.ROLE.READ,
    },
    // Settings temporarily hidden - will implement full branding config later
    // {
    //   key: 'settings',
    //   moduleId: 'settings',
    //   label: 'Settings',
    //   href: `/${slug}/account/settings`,
    //   perm: 'account.update',
    // },
  ].filter(item => !item.perm || hasPermissions(item.perm));

  // Removed System Admin section - not needed for OnPrem
  // Account admins use Account Settings to manage their account
  // For SaaS multi-tenant, we'll add back platform admin UI later

  // Business Unit-specific navigation (shown only when inside a BU)
  const buManagementItems = currentBuSlug
    ? [
        {
          key: 'bu-overview',
          moduleId: 'bu-overview',
          label: 'Overview',
          href: `/${slug}/account/workspaces/${currentBuSlug}`,
        },
        {
          key: 'bu-departments',
          moduleId: 'bu-departments',
          label: 'Departments',
          href: `/${slug}/account/workspaces/${currentBuSlug}/departments`,
        },
      ]
    : [];

  // Build dynamic product items from playbooks - separated by type
  // Use different href based on context (account level vs workspace level)
  const baseHref = isAccountLevel 
    ? `/${slug}/playbooks` 
    : `/${slug}/account/workspaces/${currentBuSlug}`;

  const standardProducts = !playbooksLoading
    ? playbooks
        .filter(pb => pb.playbook_type === 'standard_product')
        .map(playbook => ({
          key: isAccountLevel ? `account-${playbook.slug}` : `bu-${playbook.slug}`,
          label: getNavName(playbook.name, playbook.slug),
          fullLabel: playbook.name,
          description: playbook.description,
          href: `${baseHref}/${playbook.route_base || playbook.slug}`,
          iconName: playbook.icon, // Store icon name, render with color later
          playbookSlug: playbook.slug, // Store slug for color lookup
        }))
    : [];

  const customPlaybooks = !playbooksLoading
    ? playbooks
        .filter(pb => pb.playbook_type === 'custom')
        .map(playbook => ({
          key: isAccountLevel ? `account-${playbook.slug}` : `bu-${playbook.slug}`,
          label: getNavName(playbook.name, playbook.slug),
          fullLabel: playbook.name,
          description: playbook.description,
          href: `${baseHref}/${playbook.route_base || playbook.slug}`,
          iconName: playbook.icon, // Store icon name, render with color later
          playbookSlug: playbook.slug, // Store slug for color lookup
        }))
    : [];

  return (
    <nav className="flex flex-col gap-1 pr-2">
      {!isInsideBU ? (
        // Show Account navigation
        <>
          {!collapsed && (
            <div className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Account</div>
          )}
          {accountItems.map(item => {
            const active = item.key === 'overview' 
              ? pathname === item.href 
              : pathname?.startsWith(item.href);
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
          {isAccountLevel && standardProducts.length > 0 && (
            <>
              <div className="my-2 border-t border-border/60" />
              {!collapsed && (
                <div className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Playbooks</div>
              )}
              {standardProducts.map(item => {
                const active = pathname?.startsWith(item.href);
                // Find the original playbook to pass full details
                const playbook = playbooks.find(pb => pb.slug === item.playbookSlug);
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
            className="h-7 px-2 justify-start text-xs hover:bg-primary/5 mb-2"
            onClick={() => router.push(`/${slug}/account`)}
          >
            <span className="mr-2 inline-flex items-center">←</span>
            {!collapsed && 'Back to Account'}
          </Button>
          
          {!collapsed && (
            <div className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">{workspaceSingular}</div>
          )}
          {buManagementItems.map(item => {
            // Exact match for Overview, prefix match for others
            const active = item.key === 'bu-overview'
              ? pathname === item.href
              : pathname?.startsWith(item.href);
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
          <div className="my-2 border-t border-border/60" />
          {!collapsed && (
            <div className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Playbooks</div>
          )}
          
          {/* Standard Playbooks with Sub-Modules */}
          {standardProducts.map(item => {
            const playbook = playbooks.find(pb => pb.slug === item.playbookSlug);
            const isPlaybookActive = pathname?.includes(item.href);
            const isExpanded = playbook && expandedPlaybooks.has(playbook.slug);
            const subModules = playbook && isInsideBU ? getPlaybookSubModules(playbook) : [];
            const hasSubModules = subModules.length > 0 && isInsideBU;
            const playbookColors = getPlaybookColors(item.playbookSlug);
            
            const toggleExpand = (e: React.MouseEvent) => {
              e.stopPropagation();
              if (playbook) {
                setExpandedPlaybooks(prev => {
                  const next = new Set(prev);
                  if (next.has(playbook.slug)) {
                    next.delete(playbook.slug);
                  } else {
                    next.add(playbook.slug);
                  }
                  return next;
                });
              }
            };
            
            return (
              <div key={item.key} className="relative">
                {/* Colored indicator for non-active playbooks */}
                {!isPlaybookActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r" style={{ backgroundColor: `${playbookColors.hex}20` }} />
                )}
                
                {/* Main Playbook Button */}
                <div className="flex items-center">
                  {hasSubModules && !collapsed && (
                    <button
                      onClick={toggleExpand}
                      className="p-1 hover:bg-primary/5 rounded transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-3 w-3 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-3 w-3 text-muted-foreground" />
                      )}
                    </button>
                  )}
                  <Button
                    variant={isPlaybookActive && !isExpanded ? 'default' : 'ghost'}
                    size="sm"
                    className={`flex-1 h-7 px-2 justify-start text-xs ${isPlaybookActive && !isExpanded ? '' : 'hover:bg-primary/5'}`}
                    onClick={() => {
                      if (playbook) {
                        handlePlaybookClick(playbook, item.href);
                      } else {
                        router.push(item.href);
                      }
                    }}
                    title={item.fullLabel}
                  >
                    <span className="mr-2 inline-flex items-center shrink-0" style={isExpanded || !isPlaybookActive ? { color: playbookColors.hex } : {}}>
                      {getPlaybookIconElement(item.iconName, 'h-3.5 w-3.5')}
                    </span>
                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </Button>
                </div>
                
                {/* Sub-Modules (when expanded) */}
                {isExpanded && hasSubModules && !collapsed && (
                  <div className="ml-6 mt-1 space-y-0.5">
                    {subModules.map(subModule => {
                      const subModuleHref = isInsideBU 
                        ? `/${slug}/account/workspaces/${currentBuSlug}${subModule.route}`
                        : `/${slug}${subModule.route}`;
                      const isSubModuleActive = pathname === subModuleHref || pathname?.startsWith(subModuleHref);
                      const hasPermission = hasSubModulePermission(subModule);
                      
                      return (
                        <Button
                          key={subModule.id}
                          variant={isSubModuleActive ? 'default' : 'ghost'}
                          size="sm"
                          className={`h-6 px-2 justify-start text-[11px] w-full ${
                            !hasPermission ? 'opacity-50 cursor-not-allowed' : ''
                          } ${isSubModuleActive ? '' : 'hover:bg-primary/5'}`}
                          onClick={() => hasPermission && router.push(subModuleHref)}
                          disabled={!hasPermission}
                          title={subModule.description}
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
              <div className="my-2 border-t border-border/40" />
              {!collapsed && customPlaybooks.length > 0 && (
                <div className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Custom</div>
              )}
            </>
          )}
          
          {/* Custom Playbooks */}
          {customPlaybooks.map(item => {
            const active = pathname?.startsWith(item.href);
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
        onClose={() => {
          setShowWorkspaceSelector(false);
          setSelectedPlaybook(null);
        }}
        playbookName={selectedPlaybook?.name || ''}
        workspaces={enabledWorkspaces}
        onSelectWorkspace={handleWorkspaceSelected}
        loading={workspacesLoading}
      />
    </nav>
  );
}



'use client';

import { Button, getPlaybookIconElement } from '@synteraiq/design-system';
import { Building2, Users as UsersIcon, Shield, Home, Network, Briefcase, Grid, ChevronDown, ChevronRight, Plus } from 'lucide-react';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { usePathname, useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';
import { useWorkspacePlaybooks, useAccountPlaybooks } from '@/src/hooks/usePlaybooks';
import { useFetchWorkspaces } from '@/src/features/compliance/api/use-fetch-workspaces';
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

  // Fetch workspaces to resolve slug to ID
  const { data: workspacesData } = useFetchWorkspaces({
    search: currentBuSlug || undefined,
    page: 1,
    page_size: 1
  });

  // Find the workspace ID from slug
  const currentWorkspaceId = useMemo(() => {
    if (!currentBuSlug || !workspacesData?.data) return undefined;
    const workspace = workspacesData.data.find((w: any) => w.slug === currentBuSlug);
    return workspace?.id;
  }, [currentBuSlug, workspacesData]);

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
  const handlePlaybookClick = useCallback((playbook: { id: string; name: string; slug: string; route_base?: string }, href: string) => {
    if (isAccountLevel) {
      // At account level: show workspace selector (will auto-nav if only 1)
      setSelectedPlaybook(playbook);
      setTimeout(() => setShowWorkspaceSelector(true), 100);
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

  // Effect: Auto-navigate if only 1 workspace (minimize clicks!)
  useEffect(() => {
    if (selectedPlaybook && enabledWorkspaces && enabledWorkspaces.length === 1 && !workspacesLoading) {
      // Only 1 workspace - navigate directly!
      const route = selectedPlaybook.route_base || selectedPlaybook.slug;
      router.push(`/${slug}/account/workspaces/${enabledWorkspaces[0].slug}/${route}`);
      setShowWorkspaceSelector(false);
      setSelectedPlaybook(null);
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
      label: 'Overview',
      href: `/${slug}/account`,
      icon: <Home className="h-3.5 w-3.5" />,
    },
    {
      key: 'workspaces',
      label: 'Business Units',
      href: `/${slug}/account/workspaces`,
      icon: <Briefcase className="h-3.5 w-3.5" />,
      perm: PERMISSIONS.WORKSPACE.READ,
    },
    {
      key: 'users',
      label: 'Users',
      href: `/${slug}/account/users`,
      icon: <UsersIcon className="h-3.5 w-3.5" />,
      perm: PERMISSIONS.USER.READ,
    },
    {
      key: 'roles',
      label: 'Roles',
      href: `/${slug}/account/roles`,
      icon: <Shield className="h-3.5 w-3.5" />,
      perm: PERMISSIONS.ROLE.READ,
    },
  ].filter(item => !item.perm || hasPermissions(item.perm));

  // Super Admin items (for system.admin permission - platform level, not account-scoped)
  const superAdminItems = [
    {
      key: 'admin-accounts',
      label: 'Provisioned Accounts',
      href: '/admin/accounts',
      icon: <Building2 className="h-3.5 w-3.5" />,
      perm: 'system.admin',
    },
    {
      key: 'admin-provision',
      label: 'Provision Account',
      href: '/admin/provision-account',
      icon: <Plus className="h-3.5 w-3.5" />,
      perm: 'system.admin',
    },
  ].filter(item => !item.perm || hasPermissions(item.perm));

  // Business Unit-specific navigation (shown only when inside a BU)
  const buManagementItems = currentBuSlug
    ? [
        {
          key: 'bu-overview',
          label: 'Overview',
          href: `/${slug}/account/workspaces/${currentBuSlug}`,
          icon: <Building2 className="h-3.5 w-3.5" />,
        },
        {
          key: 'bu-departments',
          label: 'Departments',
          href: `/${slug}/account/workspaces/${currentBuSlug}/departments`,
          icon: <Network className="h-3.5 w-3.5" />,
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
          icon: getPlaybookIconElement(playbook.icon, 'h-3.5 w-3.5'),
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
          icon: getPlaybookIconElement(playbook.icon, 'h-3.5 w-3.5'),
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
            return (
              <Button
                key={item.key}
                variant={active ? 'default' : 'ghost'}
                size="sm"
                className={`h-7 px-2 justify-start text-xs ${active ? '' : 'hover:bg-primary/5'}`}
                onClick={() => router.push(item.href)}
              >
                <span className="mr-2 inline-flex items-center">{item.icon}</span>
                {!collapsed && item.label}
              </Button>
            );
          })}
          
          {/* Super Admin Section */}
          {isAccountLevel && superAdminItems.length > 0 && (
            <>
              <div className="my-2 border-t border-border/60" />
              {!collapsed && (
                <div className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">System Admin</div>
              )}
              {superAdminItems.map(item => {
                const active = pathname?.startsWith(item.href);
                return (
                  <Button
                    key={item.key}
                    variant={active ? 'default' : 'ghost'}
                    size="sm"
                    className={`h-7 px-2 justify-start text-xs ${active ? '' : 'hover:bg-primary/5'}`}
                    onClick={() => router.push(item.href)}
                  >
                    <span className="mr-2 inline-flex items-center">{item.icon}</span>
                    {!collapsed && item.label}
                  </Button>
                );
              })}
            </>
          )}
          
          {/* Separator and Products section for Account level */}
          {isAccountLevel && standardProducts.length > 0 && (
            <>
              <div className="my-2 border-t border-border/60" />
              {!collapsed && (
                <div className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Licensed Products</div>
              )}
              {standardProducts.map(item => {
                const active = pathname?.startsWith(item.href);
                // Find the original playbook to pass full details
                const playbook = playbooks.find(pb => pb.slug === item.key.replace('account-', '').replace('bu-', ''));
                return (
                  <Button
                    key={item.key}
                    variant={active ? 'default' : 'ghost'}
                    size="sm"
                    className={`h-7 px-2 justify-start text-xs ${active ? '' : 'hover:bg-primary/5'}`}
                    onClick={() => {
                      if (playbook) {
                        handlePlaybookClick(playbook, item.href);
                      } else {
                        router.push(item.href);
                      }
                    }}
                    title={!collapsed ? undefined : item.fullLabel}
                  >
                    <span className="mr-2 inline-flex items-center">{item.icon}</span>
                    {!collapsed && item.label}
                  </Button>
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
            return (
              <Button
                key={item.key}
                variant={active ? 'default' : 'ghost'}
                size="sm"
                className={`h-7 px-2 justify-start text-xs ${active ? '' : 'hover:bg-primary/5'}`}
                onClick={() => router.push(item.href)}
              >
                <span className="mr-2 inline-flex items-center">{item.icon}</span>
                {!collapsed && item.label}
              </Button>
            );
          })}
          
          {/* Separator for Products */}
          <div className="my-2 border-t border-border/60" />
          {!collapsed && (
            <div className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Products</div>
          )}
          
          {/* Standard Products with Sub-Modules */}
          {standardProducts.map(item => {
            const playbook = playbooks.find(pb => pb.slug === item.key.replace('account-', '').replace('bu-', ''));
            const isPlaybookActive = pathname?.includes(item.href);
            const isExpanded = playbook && expandedPlaybooks.has(playbook.slug);
            const subModules = playbook && isInsideBU ? getPlaybookSubModules(playbook) : [];
            const hasSubModules = subModules.length > 0 && isInsideBU;
            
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
              <div key={item.key}>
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
                    <span className="mr-2 inline-flex items-center shrink-0">{item.icon}</span>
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
            const tooltipText = item.description 
              ? `${item.fullLabel || item.label}\n${item.description}`
              : item.fullLabel || item.label;
            
            return (
              <Button
                key={item.key}
                variant={active ? 'default' : 'ghost'}
                size="sm"
                className={`h-7 px-2 justify-start text-xs ${active ? '' : 'hover:bg-primary/5'}`}
                onClick={() => router.push(item.href)}
                title={tooltipText}
              >
                <span className="mr-2 inline-flex items-center shrink-0">{item.icon}</span>
                {!collapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </Button>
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



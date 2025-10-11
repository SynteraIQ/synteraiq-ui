'use client';

import { Button } from '@synteraiq/design-system';
import { Building2, Users as UsersIcon, Shield, Home, TrendingUp, Network, MapPin, Briefcase, BookOpen, Grid } from 'lucide-react';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { usePathname, useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';
import { useWorkspaceModules } from '@/src/hooks/useWorkspaceModules';
import { useFetchWorkspaces } from '@/src/features/compliance/api/use-fetch-workspaces';
import { useMemo } from 'react';

export function LeftNav({ collapsed = false }: { collapsed?: boolean }) {
  const { hasPermissions } = usePermissions();
  const pathname = usePathname();
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const { workspacePlural, workspaceSingular } = useWorkspaceTerminology();

  // Check if we're inside a Business Unit context
  const buMatch = pathname?.match(/\/account\/workspaces\/([^/]+)/);
  const currentBuSlug = buMatch && buMatch[1] ? buMatch[1] : '';
  const isInsideBU = !!currentBuSlug;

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

  // Load modules for the current workspace
  const { modules, isLoading: modulesLoading } = useWorkspaceModules(currentWorkspaceId);

  // Helper to get icon component from name
  const getIconComponent = (iconName?: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      'trending-up': <TrendingUp className="h-3.5 w-3.5" />,
      'map-pin': <MapPin className="h-3.5 w-3.5" />,
      'book-open': <BookOpen className="h-3.5 w-3.5" />,
      'grid': <Grid className="h-3.5 w-3.5" />,
      'building-2': <Building2 className="h-3.5 w-3.5" />,
      'network': <Network className="h-3.5 w-3.5" />,
    };
    return iconMap[iconName || 'grid'] || <Grid className="h-3.5 w-3.5" />;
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

  // Build dynamic product items from workspace modules
  const buProductItems = currentBuSlug && !modulesLoading
    ? modules.map(module => ({
        key: `bu-${module.module_id}`,
        label: module.module_name,
        href: `/${slug}/account/workspaces/${currentBuSlug}/${module.module_route_path}`,
        icon: getIconComponent(module.module_icon),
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
            <div className="px-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Modules</div>
          )}
          {buProductItems.map(item => {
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
    </nav>
  );
}



'use client';

import { Button } from '@synteraiq/design-system';
import { Building2, Users as UsersIcon, Shield, Home, TrendingUp, Network, MapPin, Briefcase, BookOpen } from 'lucide-react';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { usePathname, useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';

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

  const buProductItems = currentBuSlug
    ? [
        {
          key: 'bu-capex',
          label: 'CapExIQ',
          href: `/${slug}/account/workspaces/${currentBuSlug}/finance/capex`,
          icon: <TrendingUp className="h-3.5 w-3.5" />,
        },
        {
          key: 'bu-field',
          label: 'FieldIQ',
          href: `/${slug}/account/workspaces/${currentBuSlug}/engineering/field`,
          icon: <MapPin className="h-3.5 w-3.5" />,
        },
        {
          key: 'bu-knowledge',
          label: 'KnowledgeIQ',
          href: `/${slug}/account/workspaces/${currentBuSlug}/knowledge`,
          icon: <BookOpen className="h-3.5 w-3.5" />,
        },
      ]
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



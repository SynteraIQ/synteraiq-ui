'use client';

import { useMemo, useCallback } from 'react';
import { IQPanelView, Button, Badge, Breadcrumb, BreadcrumbItem } from '@synteraiq/design-system';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { useRouter } from 'next/navigation';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import {
  Brain,
  TrendingUp,
  Users,
  Shield,
  FileText,
  BookOpenCheck,
  MapPin,
  HardHat,
  ShieldCheck,
  Building2,
  Grid3x3,
  Workflow,
  MessageSquare,
  FileCode,
  Plug,
  BarChart3,
  Eye,
  Edit,
  Lock,
  AlertCircle,
  Upload,
  Clock,
  FileUp,
  Search,
  Settings
} from 'lucide-react';
import { useFetchIQModules } from '@/src/features/workspace/api/use-fetch-iq-modules';

type WorkspaceLandingViewProps = {
  accountSlug: string;
  workspaceSlug: string;
};

export default function WorkspaceLandingView({ accountSlug, workspaceSlug }: WorkspaceLandingViewProps) {
  const router = useRouter();
  const { data, isLoading, isError } = useFetchIQModules(workspaceSlug);
  const { userPermissions } = usePermissions();

  const modules = useMemo(() => {
    const payload = (data as any)?.data ?? data;
    return payload?.modules ?? [];
  }, [data]);

  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    'trending-up': TrendingUp,
    'users': Users,
    'shield': Shield,
    'file-text': FileText,
    'brain': Brain,
    'upload': Upload,
    'clock': Clock,
    'file-up': FileUp,
    'search': Search,
    'eye': Eye,
    'edit': Edit,
    'lock': Lock,
    'alert-circle': AlertCircle,
    'book-open-check': BookOpenCheck,
    'map-pin': MapPin,
    'hard-hat': HardHat,
    'shield-check': ShieldCheck,
    'building': Building2,
    'building2': Building2,
    'grid': Grid3x3,
    'grid3x3': Grid3x3,
    'workflow': Workflow,
    'message-square': MessageSquare,
    'file-code': FileCode,
    'plug': Plug,
    'bar-chart': BarChart3,
    'bar-chart3': BarChart3
  };

  const getIconForModule = (m: any): React.ComponentType<{ className?: string }> => {
    const byIcon = m?.icon ? iconMap[m.icon] : undefined;
    if (byIcon) return byIcon;
    const id = String(m?.id || '').toLowerCase();
    const slug = String(m?.slug || '').toLowerCase();
    if (id.includes('knowledge') || slug.includes('knowledge')) return BookOpenCheck;
    if (id.includes('integrations') || slug.includes('integrations')) return Plug;
    if (id.includes('workflows') || slug.includes('workflows')) return Workflow;
    if (id.includes('templates') || slug.includes('templates')) return FileText;
    if (id.includes('rules') || slug.includes('rules')) return Settings;
    if (id.includes('training') || slug.includes('training')) return Clock;
    if (id.includes('trust') || slug.includes('trust')) return Shield;
    if (id.includes('monitor') || slug.includes('monitor')) return BarChart3;
    if (id.includes('governance') || slug.includes('governance')) return ShieldCheck;
    if (id.includes('account') || slug === 'account') return Building2;
    return Brain;
  };

  const isProductModule = (m: any): boolean => {
    // Only treat as product when explicitly labeled by backend
    const category = String(m?.category || '').toLowerCase();
    return category === 'product';
  };

  type ProductItem = { id: string; slug?: string; name: string; desc: string; Icon: React.ComponentType<{ className?: string }>; enabled: boolean; status?: string; canAccess?: boolean; setupRequired?: boolean; domain?: string };
  const productModules: ProductItem[] = useMemo(() => {
    return (modules as any[])
      .filter((m: any) => isProductModule(m))
      .map((m: any) => ({
        id: String(m.id),
        slug: m.slug ? String(m.slug) : undefined,
        name: String(m.name),
        desc: String(m.description || ''),
        Icon: getIconForModule(m),
        // Enabled should reflect workspace-enabled only
        enabled: Boolean(m.enabled_in_current_workspace || (Array.isArray(m.deployments) && m.deployments.length > 0)),
        status: m.status ? String(m.status) : undefined,
        canAccess: typeof m.can_access === 'boolean' ? Boolean(m.can_access) : undefined,
        setupRequired: Boolean(m.setup_required),
        domain: String(m.domain || '')
      }));
  }, [modules]);

  // Classify product modules into Enabled list (simple)
  const enabledProducts = useMemo(() => {
    const list = Array.isArray(modules) ? (modules as any[]) : [];
    const products = list.filter((m: any) => isProductModule(m));
    return products.filter((m: any) => (m.enabled_in_current_workspace === true) || (Array.isArray(m.deployments) && m.deployments.length > 0));
  }, [modules]);

  type PlatformItem = { id: string; slug?: string; name: string; desc: string; layer?: string; Icon: React.ComponentType<{ className?: string }>; enabled: boolean; status?: string; canAccess?: boolean };
  const platformModules: PlatformItem[] = useMemo(() => {
    return (modules as any[])
      .filter((m: any) => !isProductModule(m))
      .filter((m: any) => String(m.id) !== 'account')
      .map((m: any) => ({
        id: String(m.id),
        slug: m.slug ? String(m.slug) : undefined,
        name: String(m.name),
        desc: String(m.description || ''),
        layer: m.layer ? String(m.layer) : undefined,
        Icon: iconMap[m.icon] || Brain,
        enabled: Boolean(m.enabled),
        status: m.status ? String(m.status) : undefined,
        canAccess: typeof m.can_access === 'boolean' ? Boolean(m.can_access) : undefined
      }));
  }, [modules]);

  const getModuleHref = useCallback((id: string, slug?: string): string => {
    // Account-level modules (no workspace context)
    if (id === 'account' || slug === 'account') {
      return `/${accountSlug}/account`;
    }

    // Special cases for platform modules (account-level)
    if (id === 'knowledge') {
      return `/${accountSlug}/knowledge`;
    }

    // Product modules (workspace-scoped)
    // Format: /{accountSlug}/account/workspaces/{workspaceSlug}/{module-slug}
    const cleanSlug = slug ? slug.replace(/^\//, '') : '';
    return `/${accountSlug}/account/workspaces/${workspaceSlug}/${cleanSlug}`;
  }, [accountSlug, workspaceSlug]);

  // Check if user has account-level admin permissions (permission-based check)
  const hasAccountAdminPermissions = useMemo(() => {
    const canManageWorkspaces = userPermissions.includes('workspace.create') || 
                                 userPermissions.includes('workspace.delete');
    const canManageAllUsers = userPermissions.includes('user.create') && 
                              userPermissions.includes('user.delete');
    const canManageRoles = userPermissions.includes('role.create') || 
                           userPermissions.includes('role.assign');
    
    return canManageWorkspaces || (canManageAllUsers && canManageRoles);
  }, [userPermissions]);

  // Build quick actions based on permissions
  const quickActions = useMemo(() => {
    const actions = [];
    
    // Only show "Back to Account Overview" for account admins
    if (hasAccountAdminPermissions) {
      actions.push({
        id: 'back-to-account',
        label: '← Back to Account Overview',
        onClick: () => router.push(`/${accountSlug}`)
      });
    }
    
    // Removed: Users, Roles, Departments (these are account-wide, not workspace-specific)
    // All people/structure management happens at account level
    
    return actions;
  }, [hasAccountAdminPermissions, accountSlug, router]);

  return (
    <IQPanelWrapper>
      <IQPanelView
        quickActions={quickActions}
        inputPlaceholder={accountSlug?.toLowerCase() === 'gmrgroup'
          ? 'Ask GMR anything or type a command.'
          : `Ask ${accountSlug?.toUpperCase() || 'the platform'} anything or type a command.`}
      >
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          {/* Breadcrumbs */}
          <Breadcrumb
            items={[
              { label: 'Account', path: `/${accountSlug}` },
              { label: 'Workspaces', path: `/${accountSlug}/account/workspaces` },
              { label: workspaceSlug, current: true }
            ]}
            onNavigate={(path) => router.push(path)}
            className="mb-4"
          />

          {isLoading && (
            <div className="text-sm text-muted-foreground">Loading workspace modules...</div>
          )}
          {isError && (
            <div className="text-sm text-destructive">Failed to load IQ modules for this workspace.</div>
          )}
          {!isLoading && !isError && (
            <div className="space-y-6">
              {/* Quick actions now provided via IQPanel quickActions (below chat) to match main landing */}

              {/* Enabled Modules (simplified) */}
              <div>
                <h3 className="text-xs font-medium text-muted-foreground uppercase mb-1">Enabled modules</h3>
                {enabledProducts.length === 0 ? (
                  <div className="text-xs text-muted-foreground">No enabled modules in this workspace.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {Object.entries(enabledProducts.reduce((acc: Record<string, any[]>, m: any) => {
                      const d = String(m.domain || 'general');
                      (acc[d] = acc[d] || []).push(m);
                      return acc;
                    }, {})).map(([domain, items]) => (
                      <div key={`enabled-${domain}`} className="border rounded-md p-2 bg-white">
                        <div className="text-[11px] font-medium text-muted-foreground mb-1 capitalize">{domain}</div>
                        <div className="flex flex-wrap gap-1.5">
                          {items.map((m: any) => {
                            const Icon = getIconForModule(m);
                            const slug = m.slug ? String(m.slug) : undefined;
                            const isDisabled = (m.status && String(m.status) !== 'active') || m.can_access === false;
                            return (
                              <Button
                                key={`en-${m.id}`}
                                size="xs"
                                variant="outline"
                                onClick={() => slug && router.push(getModuleHref(String(m.id), slug))}
                                className={`inline-flex items-center gap-2 rounded-full leading-none ${isDisabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : ''}`}
                                aria-disabled={isDisabled}
                                title={`${m.name} — ${m.description || ''}`}
                              >
                                <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-green-100">
                                  <Icon className="h-3 w-3" />
                                </span>
                                <span className="truncate max-w-[260px] text-[12px]">{m.name}</span>
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                              </Button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Workspace Management Section Removed */}
              {/* Users, Roles, and Departments are account-wide concepts */}
              {/* All people/structure management happens at account level */}
              
              {/* Platform Sections - Coming Soon (Commented Out) */}
              
              {/* Core Platform - Hidden until ready */}
              {/* {platformModules.filter(p => p.layer === 'essentials').length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-muted-foreground uppercase mb-1">Core Platform</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {platformModules.filter(p => p.layer === 'essentials').map(({ id, slug, name, desc, Icon, status, canAccess }) => {
                      const isDisabled = (status && status !== 'active') || canAccess === false;
                      return (
                        <button onClick={() => router.push(getModuleHref(id, slug))} key={id} className={`text-left border rounded-md p-3 bg-white flex items-start gap-3 transition ${isDisabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : 'hover:bg-muted/40'}`} aria-disabled={isDisabled}>
                          <span className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-muted/60">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="text-sm font-medium">{name}</div>
                            <div className="text-xs text-muted-foreground">{desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )} */}

              {/* Automation - Hidden until ready */}
              {/* {platformModules.filter(p => p.layer === 'productivity').length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-muted-foreground uppercase mb-1">Automation</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {platformModules.filter(p => p.layer === 'productivity').map(({ id, slug, name, desc, Icon, status, canAccess }) => {
                      const isDisabled = (status && status !== 'active') || canAccess === false;
                      return (
                        <button onClick={() => router.push(getModuleHref(id, slug))} key={id} className={`text-left border rounded-md p-3 bg-white flex items-start gap-3 transition ${isDisabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : 'hover:bg-muted/40'}`} aria-disabled={isDisabled}>
                          <span className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-muted/60">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="text-sm font-medium">{name}</div>
                            <div className="text-xs text-muted-foreground">{desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )} */}

              {/* Integrations & Insights - Hidden until ready */}
              {/* {platformModules.filter(p => p.layer === 'integrations' || p.layer === 'extend').length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-muted-foreground uppercase mb-1">Integrations & Insights</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {platformModules.filter(p => p.layer === 'integrations' || p.layer === 'extend').map(({ id, slug, name, desc, Icon, status, canAccess }) => {
                      const isDisabled = (status && status !== 'active') || canAccess === false;
                      return (
                        <button onClick={() => router.push(getModuleHref(id, slug))} key={id} className={`text-left border rounded-md p-3 bg-white flex items-start gap-3 transition ${isDisabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : 'hover:bg-muted/40'}`} aria-disabled={isDisabled}>
                          <span className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-muted/60">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="text-sm font-medium">{name}</div>
                            <div className="text-xs text-muted-foreground">{desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )} */}
            </div>
          )}
        </div>
      </IQPanelView>
    </IQPanelWrapper>
  );
}



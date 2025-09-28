'use client';

import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { useAuth } from '@/src/providers/AuthContext';
import { IQPanelView, TileGrid, Badge, Card } from '@synteraiq/design-system';
import { useFetchWorkspaces } from '@/src/features/compliance/api/use-fetch-workspaces';
import {
  Brain,
  Plus,
  Upload,
  Clock,
  FileUp,
  Search,
  AlertCircle,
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
  Lock
} from 'lucide-react';
import { Settings, Briefcase } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { cn } from '@synteraiq/design-system/utils';

// Icon mapping for modules from API
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'trending-up': TrendingUp,
  'users': Users,
  'shield': Shield,
  'file-text': FileText,
  'brain': Brain,
  'plus': Plus,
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

type ModuleItem = {
  id: string;
  name: string;
  description: string;
  slug: string;
  icon: string;
  status: string;
  category: string;
  layer?: string;
  domain?: string;
  features?: string[];
  required_permissions?: string[];
  deployments?: any[];
  enabled?: boolean;
  requires_workspace?: boolean;
  setup_required?: boolean;
  can_access?: boolean;
  can_activate?: boolean;
  can_setup?: boolean;
  workspace_prerequisite?: { required: boolean; exists: boolean; message?: string | null } | null;
};


// Main Landing Component
export function SynteraIQLandingEnhanced({ userName = 'User' }: { userName?: string }) {
  const router = useRouter();
  const { user, iqModules: iqModulesData } = useAuth();
  const { data: workspacesResponse } = useFetchWorkspaces();
  const workspaces = workspacesResponse?.data || [];
  const effectiveIqModules: any = useMemo(() => iqModulesData ?? null, [iqModulesData]);
  const { userPermissions } = usePermissions();
  const [accountSlug, setAccountSlug] = useState<string>('');

  // Check if user can enable modules (has workspace.create or workspace.update)
  const canEnableModules = userPermissions.includes('workspace.create') || userPermissions.includes('workspace.update');


  // Get account slug from workspace context or user
  useEffect(() => {
    if (effectiveIqModules?.workspace_context?.account_slug) {
      setAccountSlug(effectiveIqModules.workspace_context.account_slug);
    } else if (user) {
      setAccountSlug(user.account_slug || '');
    }
  }, [user, effectiveIqModules]);

  // Removed automatic redirect - let users stay on landing page
  // Users can navigate to specific modules via tiles or quick actions

  // No fallback needed - we get modules from auth

  // Process modules from auth data with workspace awareness
  const products = useMemo(() => {
    if (!effectiveIqModules?.modules) return [];

    const currentWorkspaceId = effectiveIqModules.workspace_context?.current_workspace?.id;

    // Process all modules (both product and platform)
    return (effectiveIqModules.modules as ModuleItem[])
      .map((module: ModuleItem) => {
        const IconComponent = iconMap[module.icon] || Brain;

        // Backend-driven module state determination
        let moduleState = 'coming_soon';
        let stateMessage = '';
        let accessDetails = null;

        // Analyze user permissions for detailed messaging
        const userHasAnyRequiredPermission = module.required_permissions?.some(perm =>
          userPermissions.includes(perm)
        ) || false;

        const userHasReadPermission = module.required_permissions?.some(perm =>
          perm.includes('.read') && userPermissions.includes(perm)
        ) || false;

        const userHasWritePermissions = module.required_permissions?.some(perm =>
          (perm.includes('.create') || perm.includes('.update') || perm.includes('.delete')) &&
          userPermissions.includes(perm)
        ) || false;

        // Check if module is deployed in any workspace
        const hasDeployments = module.deployments && module.deployments.length > 0;

        // Use backend flags to determine state (backend-controlled)
        if (module.requires_workspace && !currentWorkspaceId) {
          moduleState = 'not_enabled';
          stateMessage = 'Workspace Required';
        } else if (module.status === 'coming_soon') {
          moduleState = 'coming_soon';
          stateMessage = 'Coming Soon';
        } else if (!module.enabled && !hasDeployments) {
          // Only show "Not Enabled" if there are no deployments
          moduleState = 'not_enabled';
          stateMessage = 'Not Enabled';
        } else if (module.setup_required) {
          moduleState = 'setup_required';
          stateMessage = 'Setup Required';
        } else if (module.can_access === true) {
          // Backend says user can access - determine level based on permissions
          if (userHasReadPermission && !userHasWritePermissions) {
            moduleState = 'limited_access';
            stateMessage = 'Read Only';
            accessDetails = {
              hasRead: true,
              hasWrite: false,
              missingPermissions: module.required_permissions?.filter(perm =>
                !userPermissions.includes(perm) && (perm.includes('.create') || perm.includes('.update') || perm.includes('.delete'))
              ) || []
            };
          } else if (userHasAnyRequiredPermission && !userHasWritePermissions) {
            moduleState = 'partial_access';
            stateMessage = 'Limited Access';
            accessDetails = {
              hasRead: userHasReadPermission,
              hasWrite: userHasWritePermissions,
              missingPermissions: module.required_permissions?.filter(perm =>
                !userPermissions.includes(perm)
              ) || []
            };
          } else {
            moduleState = 'active';
            stateMessage = 'Active';
          }
        } else if (module.can_access === false) {
          // Backend explicitly says no access
          moduleState = 'no_permissions';
          stateMessage = 'No Access';
          accessDetails = {
            hasRead: false,
            hasWrite: false,
            missingPermissions: module.required_permissions || [],
            requiredPermissions: module.required_permissions || []
          };
        } else {
          // Fallback when can_access is undefined - should not happen with proper backend
          moduleState = 'no_permissions';
          stateMessage = 'Access Pending';
          accessDetails = {
            hasRead: userHasReadPermission,
            hasWrite: userHasWritePermissions,
            missingPermissions: module.required_permissions?.filter(perm =>
              !userPermissions.includes(perm)
            ) || [],
            requiredPermissions: module.required_permissions || []
          };
        }

        // Check if current workspace has this module deployed
        const workspaceDeployment = currentWorkspaceId ?
          module.deployments?.find(d => d.workspace_id === currentWorkspaceId) : null;

        // Compute href with special-case for Account → /account
        // If module requires a workspace, route under a workspace slug (current if present, else fallback)
        let moduleHref = (module.id === 'account' || module.slug === 'account')
          ? '/account'
          : `/${module.slug}`;
        if (module.requires_workspace && module.slug) {
          const currentWorkspaceSlug = currentWorkspaceId
            ? effectiveIqModules.workspace_context?.current_workspace?.slug
            : undefined;
          const fallbackWorkspaceSlug = currentWorkspaceSlug
            || (Array.isArray(module.deployments) && module.deployments.length > 0
                  ? module.deployments[0]?.workspace_slug
                  : undefined)
            || (Array.isArray(workspaces) && workspaces.length > 0
                  ? workspaces[0]?.slug
                  : undefined);
          if (fallbackWorkspaceSlug) {
            moduleHref = `/account/workspaces/${fallbackWorkspaceSlug}/${module.slug}`;
          }
        }

        return {
          id: module.id,
          title: module.name,
          desc: module.description,
          href: moduleHref,
          icon: IconComponent,
          bullets: module.features || [],
          badge: stateMessage,
          moduleState,
          // Backend fields
          enabled: module.enabled,
          status: module.status,
          category: module.category || 'product',
          layer: module.layer,
          requiresWorkspace: module.requires_workspace,
          setupRequired: module.setup_required || false,
          canActivate: module.can_activate || false,
          canAccess: module.can_access || false,
          canSetup: module.can_setup || false,
          workspacePrerequisiteExists: module.workspace_prerequisite?.exists === true,
          // Permission analysis
          requiredPermissions: module.required_permissions || [],
          accessDetails,
          userHasAnyRequiredPermission,
          userHasReadPermission,
          userHasWritePermissions,
          // Workspace deployment info
          workspaceDeployment,
          hasWorkspace: !!currentWorkspaceId
        };
      });
  }, [effectiveIqModules, userPermissions, workspaces]);

  // Map workspace -> enabled modules from catalog deployments
  const workspaceModules = useMemo(() => {
    const map: Record<string, { id: string; name: string; slug: string; icon: any; can_access: boolean }[]> = {};
    if (!effectiveIqModules?.modules) return map;

    const modules = effectiveIqModules.modules as ModuleItem[];
    const byId = new Map<string, ModuleItem>();
    const bySlug = new Map<string, ModuleItem>();
    modules.forEach((m) => {
      byId.set(String(m.id), m);
      bySlug.set(String(m.slug), m);
    });

    // Seed from catalog deployments
    modules.forEach((m) => {
      (m.deployments || []).forEach((d: any) => {
        const list = map[d.workspace_id] || (map[d.workspace_id] = []);
        if (!list.some((x) => x.id === m.id)) {
          list.push({ id: m.id, name: m.name, slug: m.slug, icon: iconMap[m.icon] || Brain, can_access: !!m.can_access });
        }
      });
    });

    // Merge from workspace settings (iq_modules may contain ids or slugs)
    for (const ws of workspaces) {
      const enabled = Array.isArray(ws.settings?.iq_modules) ? ws.settings.iq_modules : [];
      if (!enabled || enabled.length === 0) continue;
      const list = map[ws.id] || (map[ws.id] = []);
      for (const entry of enabled) {
        const key = String(entry);
        const m = byId.get(key) || bySlug.get(key);
        if (m && !list.some((x) => x.id === m.id)) {
          list.push({ id: m.id, name: m.name, slug: m.slug, icon: iconMap[m.icon] || Brain, can_access: !!m.can_access });
        }
      }
    }

    return map;
  }, [effectiveIqModules, workspaces]);

  // Simple product modules view (non-clickable status cards)
  const productModules = useMemo(() => {
    if (!effectiveIqModules?.modules) return [] as Array<{ id: string; slug: string; name: string; desc: string; Icon: any; enabled: boolean; requiresWorkspace: boolean }>;
    const modules = effectiveIqModules.modules as ModuleItem[];
    return modules
      .filter((m) => m.category === 'product')
      .map((m) => {
        const Icon = iconMap[m.icon] || Brain;
        const enabled = Boolean((m as any).enabled || (m as any).is_deployed || (m as any).enabled_in_current_workspace);
        return { id: m.id, slug: m.slug, name: m.name, desc: m.description, Icon, enabled, requiresWorkspace: !!(m as any).requires_workspace, domain: (m as any).domain } as any;
      });
  }, [effectiveIqModules]);

  const domainOrder = ['finance', 'engineering', 'knowledge', 'platform', 'general'];
  const getDomainRank = (d?: string) => {
    const key = (d || 'general').toLowerCase();
    const idx = domainOrder.indexOf(key);
    return idx >= 0 ? idx : domainOrder.length;
  };

  // Check if user has admin permissions (account, user, role, workspace management)
  const hasAdminPermissions = userPermissions.some(p =>
    p.startsWith('account.') ||
    p.startsWith('user.') ||
    p.startsWith('role.') ||
    p.startsWith('workspace.')
  );


  // Enhance tiles with proper hrefs and separate by category
  const { enhancedProducts, platformFeatures } = useMemo(() => {
    const allProducts = products.map(product => ({
      ...product,
      href: product.href.startsWith('/') ? `${accountSlug}${product.href}` : product.href,
      // Disable product click on main landing to avoid workspace slug issues
      onClickDisabled: product.category === 'product'
    }));

    // Separate products from platform features
    const productItems = allProducts.filter(p => p.category === 'product');
    // Show platform features section only if available
    const platformItems = allProducts.filter(p => p.category === 'platform');


    return {
      enhancedProducts: productItems,
      platformFeatures: platformItems
    };
  }, [products, accountSlug]);

  // Get a summary of user's access with workspace awareness
  const getPermissionSummary = () => {
    // Count different module states
    const activeModules = enhancedProducts.filter(p => p.moduleState === 'active').length;
    const limitedAccessModules = enhancedProducts.filter(p => p.moduleState === 'limited_access').length;
    const partialAccessModules = enhancedProducts.filter(p => p.moduleState === 'partial_access').length;
    const noPermissionModules = enhancedProducts.filter(p => p.moduleState === 'no_permissions').length;
    const totalModules = enhancedProducts.length;
    const accessibleModules = activeModules + limitedAccessModules + partialAccessModules;


    if (activeModules === totalModules) {
      return 'Full Access';
    }

    if (accessibleModules === 0) {
      return noPermissionModules > 0 ? 'Permission Required' : 'No Active Modules';
    }

    if (limitedAccessModules > 0 || partialAccessModules > 0) {
      return `${accessibleModules} of ${totalModules} accessible`;
    }

    return `${activeModules} of ${totalModules} active`;
  };

  // Handle tile navigation
  const handleTileClick = (href: string) => {
    router.push(href);
  };

  return (
    <IQPanelView
      inputPlaceholder={accountSlug?.toLowerCase() === 'gmrgroup'
        ? "Ask GMR anything or type a command."
        : `Ask ${accountSlug?.toUpperCase() || 'the platform'} anything or type a command.`}
    >
      <div className="container mx-auto px-4 py-2 space-y-4 max-w-7xl">
        


        {/* Workspace + Products */}
        {!effectiveIqModules ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-muted-foreground">Loading modules...</div>
          </div>
        ) : (
          <>
            {productModules.length > 0 && (
              <div>
                <h3 className="text-xs font-medium text-muted-foreground uppercase mb-1">Products</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {Object.entries((productModules as any[]).reduce((acc: Record<string, any[]>, m: any) => {
                    const domain = m.domain || 'general';
                    (acc[domain] = acc[domain] || []).push(m);
                    return acc;
                  }, {})).sort(([a], [b]) => getDomainRank(a) - getDomainRank(b)).map(([domain, items]) => (
                    <div key={domain} className="border rounded-md p-2 bg-white">
                      <div className="text-[11px] font-medium text-muted-foreground mb-1 capitalize">{domain}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {items.map(({ id, name, desc, Icon, enabled, requiresWorkspace }) => (
                          <div
                            key={id}
                            className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border bg-white text-[12px] leading-none select-none"
                          >
                            <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-muted/60">
                              <Icon className="h-3 w-3" />
                            </span>
                            <span className="truncate max-w-[260px]" title={`${name} — ${desc}`}>{name} — {desc}</span>
                            <span className={`inline-block h-2 w-2 rounded-full ${enabled ? 'bg-green-500' : 'bg-gray-400'}`} />
                            {!enabled && requiresWorkspace && (
                              canEnableModules ? (
                                <button
                                  onClick={() => router.push(`/${accountSlug}/account/workspaces?action=create&module=${id}`)}
                                  className="ml-1 px-2 py-0.5 text-[10px] rounded border bg-blue-600 text-white hover:bg-blue-700"
                                >
                                  Enable
                                </button>
                              ) : (
                                <span className="ml-1 text-[10px] text-muted-foreground">Workspace required</span>
                              )
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          {workspaces.length > 0 && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {workspaces.map((ws: any) => {
                const modules = workspaceModules[ws.id] || [];
                const displayModules = modules.slice(0, 4);
                const extraCount = Math.max(0, modules.length - displayModules.length);
                return (
                  <Card
                    key={ws.id}
                    className="p-2 rounded-md transition cursor-pointer"
                    onClick={() => router.push(`/${accountSlug}/account/workspaces/${ws.slug}`)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-medium text-[12px] truncate" title={ws.name}>{ws.name}</h4>
                      </div>
                      <Badge variant="secondary" className="text-[10px] shrink-0">{modules.length}</Badge>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {modules.length === 0 ? (
                        <span className="text-[10px] text-muted-foreground">No IQs</span>
                      ) : (
                        <>
                          {displayModules.map((m) => {
                            const Icon = m.icon;
                            return (
                          <button
                                key={m.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/${accountSlug}/account/workspaces/${ws.slug}/${m.slug}`);
                            }}
                                className="bg-transparent p-0"
                                title={m.name}
                              >
                                <Badge variant="secondary" className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px]">
                                  <Icon className="h-3 w-3" />
                                  <span className="truncate max-w-[84px]">{m.name}</span>
                                </Badge>
                              </button>
                            );
                          })}
                          {extraCount > 0 && (
                            <Badge variant="outline" className="inline-flex items-center px-1.5 py-0.5 text-[10px]">
                              +{extraCount} more
                            </Badge>
                          )}
                        </>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
          )}
        
          </>
        )}

        {/* Account Management */}
        <div>
          <h3 className="text-xs font-medium text-muted-foreground uppercase mb-1">Account Management</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Card className="p-2 rounded-md transition cursor-pointer" onClick={() => router.push(`/${accountSlug}/account/workspaces`)}>
              <div className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-muted/60">
                  <Briefcase className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium">Workspaces</div>
                  <div className="text-xs text-muted-foreground truncate">Create and manage workspaces</div>
                </div>
              </div>
            </Card>
            <Card className="p-2 rounded-md transition cursor-pointer" onClick={() => router.push(`/${accountSlug}/account/departments`)}>
              <div className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-muted/60">
                  <Building2 className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium">Departments</div>
                  <div className="text-xs text-muted-foreground truncate">Organizational hierarchy & teams</div>
                </div>
              </div>
            </Card>
            <Card className="p-2 rounded-md transition cursor-pointer" onClick={() => router.push(`/${accountSlug}/account/users`)}>
              <div className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-muted/60">
                  <Users className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium">Users</div>
                  <div className="text-xs text-muted-foreground truncate">Invite and manage users</div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Platform Features Section - Only for users with admin permissions */}
        {platformFeatures?.length > 0 && (
          <>
            {/* Core Platform */}
            {platformFeatures.filter(p => p.layer === 'essentials').length > 0 && (
              <TileGrid
                title="Core Platform"
                items={platformFeatures.filter(p => p.layer === 'essentials').map((item) => ({
                  href: item.href,
                  title: item.title,
                  desc: item.desc,
                  bullets: item.bullets,
                  icon: item.icon,
                  badge: item.badge,
                  disabled: item.status !== 'active',
                  size: 'default' as const
                }))}
                spacing="compact"
                onTileClick={handleTileClick}
              />
            )}

            {/* Automation */}
            {platformFeatures.filter(p => p.layer === 'productivity').length > 0 && (
              <TileGrid
                title="Automation"
                items={platformFeatures.filter(p => p.layer === 'productivity').map((item) => ({
                  href: item.href,
                  title: item.title,
                  desc: item.desc,
                  bullets: item.bullets,
                  icon: item.icon,
                  badge: item.badge,
                  disabled: item.status !== 'active',
                  size: 'default' as const
                }))}
                spacing="compact"
                onTileClick={handleTileClick}
              />
            )}

            {/* Integrations & Extend */}
            {platformFeatures.filter(p => p.layer === 'integrations' || p.layer === 'extend').length > 0 && (
              <TileGrid
                title="Integrations & Insights"
                items={platformFeatures.filter(p => p.layer === 'integrations' || p.layer === 'extend').map((item) => ({
                  href: item.href,
                  title: item.title,
                  desc: item.desc,
                  bullets: item.bullets,
                  icon: item.icon,
                  badge: item.badge,
                  disabled: item.status !== 'active',
                  size: 'default' as const
                }))}
                spacing="compact"
                onTileClick={handleTileClick}
              />
            )}
          </>
        )}

        {/* Empty State */}
        {enhancedProducts.length === 0 && (!hasAdminPermissions || !platformFeatures || platformFeatures.length === 0) && (
          <Card className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Welcome! Your account is being set up.</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {userPermissions.length === 0
                ? "You don't have any permissions assigned yet."
                : userPermissions.every(p => p.includes('.read'))
                ? "You currently have view-only access."
                : "Your permissions are being configured."}
            </p>
            <p className="text-xs text-muted-foreground">
              Please contact your administrator for access to additional features.
            </p>
          </Card>
        )}

      </div>
    </IQPanelView>
  );
}
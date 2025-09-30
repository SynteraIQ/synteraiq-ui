'use client';

import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { useAuth } from '@/src/providers/AuthContext';
import { IQPanelView, TileGrid, Badge, Card, Button, Select, SelectTrigger, SelectContent, SelectItem, SelectValue, useIqPanel } from '@synteraiq/design-system';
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
  Lock,
  ArrowRight
} from 'lucide-react';
import { Settings, Briefcase, Crown } from 'lucide-react';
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
  const { handleActionExecution } = useIqPanel();
  const { user, iqModules: iqModulesData } = useAuth();
  const { data: workspacesResponse } = useFetchWorkspaces();
  const workspaces = workspacesResponse?.data || [];
  const [selectedWorkspaceSlug, setSelectedWorkspaceSlug] = useState<string>("");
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

  // Initialize default workspace selection: current workspace → user's default → first workspace
  useEffect(() => {
    if (selectedWorkspaceSlug) return;
    const currentSlug = effectiveIqModules?.workspace_context?.current_workspace?.slug;
    const userDefaultId: string | undefined = (user as any)?.default_workspace_id;
    let slug = '';
    if (currentSlug) {
      slug = currentSlug;
    } else if (userDefaultId && Array.isArray(workspaces)) {
      const match = workspaces.find((w: any) => String(w.id) === String(userDefaultId));
      if (match) slug = match.slug;
    }
    if (!slug && Array.isArray(workspaces) && workspaces.length > 0) {
      slug = workspaces[0].slug;
    }
    if (slug) setSelectedWorkspaceSlug(slug);
  }, [effectiveIqModules, user, workspaces, selectedWorkspaceSlug]);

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
            {/* Workspace Switcher (compact, consistent styling) */}
            <Card className="p-2 mb-3 bg-white/90 border-muted/60 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Workspace</span>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Select value={selectedWorkspaceSlug} onValueChange={(slug) => setSelectedWorkspaceSlug(slug)}>
                    <SelectTrigger className="h-8 text-xs w-full sm:w-56">
                      <SelectValue placeholder="Select workspace…" />
                    </SelectTrigger>
                    <SelectContent className="text-xs">
                      {workspaces.map((ws: any) => (
                        <SelectItem key={ws.id} value={ws.slug}>{ws.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => router.push(`/${accountSlug}/account/workspaces`)}
                  >
                    <Briefcase className="h-3 w-3 mr-1" />
                    Manage
                  </Button>
                  <Button
                    size="sm"
                    className="h-8 text-xs"
                    disabled={!selectedWorkspaceSlug}
                    onClick={() => selectedWorkspaceSlug && router.push(`/${accountSlug}/account/workspaces/${selectedWorkspaceSlug}`)}
                  >
                    Go to workspace
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </div>
            </Card>

            {/* Quick actions under chat area (Consistency with Governance page) */}
            <IQPanelView
              quickActions={[
                {
                  id: 'create-workspace',
                  label: '💼 Create Workspace',
                  onClick: () => router.push(`/${accountSlug}/account/workspaces?action=create`)
                },
                {
                  id: 'create-role',
                  label: '🛡️ Create Role',
                  onClick: () => router.push(`/${accountSlug}/account/roles?action=create`)
                },
                {
                  id: 'create-department',
                  label: '🧩 Create Department',
                  onClick: () => router.push(`/${accountSlug}/account/departments?action=create`)
                }
              ]}
            >
              {/* Empty body - we're only using the quickActions slot to render under the chat area */}
              <div />
            </IQPanelView>

            {/* Products section intentionally hidden on main landing to avoid accidental clicks.
                Use the Explore products button above to navigate to workspace landing. */}
        
          </>
        )}

        {/* Account Management */}
        <div>
          <h3 className="text-xs font-medium text-muted-foreground uppercase mb-1">Account Management</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Card className="p-2 rounded-md transition cursor-pointer bg-white shadow-sm hover:shadow" onClick={() => router.push(`/${accountSlug}/account/workspaces`)}>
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
            <Card className="p-2 rounded-md transition cursor-pointer bg-white shadow-sm hover:shadow" onClick={() => router.push(`/${accountSlug}/account/departments`)}>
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
            <Card className="p-2 rounded-md transition cursor-pointer bg-white shadow-sm hover:shadow" onClick={() => router.push(`/${accountSlug}/account/users`)}>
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
            <Card className="p-2 rounded-md transition cursor-pointer bg-white shadow-sm hover:shadow" onClick={() => router.push(`/${accountSlug}/account/roles`)}>
              <div className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-muted/60">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium">Roles & Permissions</div>
                  <div className="text-xs text-muted-foreground truncate">Manage roles and access</div>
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
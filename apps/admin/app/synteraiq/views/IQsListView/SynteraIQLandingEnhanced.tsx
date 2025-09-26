'use client';

import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { useAuth } from '@/src/providers/AuthContext';
import { IQPanelView, TileGrid, Badge, Card } from '@synteraiq/design-system';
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


// Main Landing Component
export function SynteraIQLandingEnhanced({ userName = 'User' }: { userName?: string }) {
  const router = useRouter();
  const { user, iqModules: iqModulesData } = useAuth();
  const { userPermissions } = usePermissions();
  const [accountSlug, setAccountSlug] = useState<string>('');

  // Check if user can enable modules (has workspace.create or workspace.update)
  const canEnableModules = userPermissions.includes('workspace.create') || userPermissions.includes('workspace.update');


  // Get account slug from workspace context or user
  useEffect(() => {
    if (iqModulesData?.workspace_context?.account_slug) {
      setAccountSlug(iqModulesData.workspace_context.account_slug);
    } else if (user) {
      setAccountSlug(user.account_slug || '');
    }
  }, [user, iqModulesData]);

  // Removed automatic redirect - let users stay on landing page
  // Users can navigate to specific modules via tiles or quick actions

  // No fallback needed - we get modules from auth

  // Process modules from auth data with workspace awareness
  const products = useMemo(() => {
    if (!iqModulesData?.modules) return [];

    const currentWorkspaceId = iqModulesData.workspace_context?.workspace_id;

    // Simply map the modules from backend with enhanced workspace logic
    return iqModulesData.modules
      .filter(module => module.category === 'product') // Only show product IQs
      .map(module => {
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

        // Use backend flags to determine state (backend-controlled)
        if (module.status === 'coming_soon') {
          moduleState = 'coming_soon';
          stateMessage = 'Coming Soon';
        } else if (module.requires_workspace && !currentWorkspaceId) {
          moduleState = 'workspace_required';
          stateMessage = 'Workspace Required';
        } else if (!module.enabled) {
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

        return {
          id: module.id,
          title: module.name,
          desc: module.description,
          href: `/${module.slug}`,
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
  }, [iqModulesData]);

  // Enhance tiles with proper hrefs and separate by category
  const { enhancedProducts, platformFeatures } = useMemo(() => {
    const allProducts = products.map(product => ({
      ...product,
      href: product.href.startsWith('/') ? `${accountSlug}${product.href}` : product.href,
    }));

    // Separate products from platform features
    const productItems = allProducts.filter(p => p.category === 'product');
    const platformItems = allProducts.filter(p => p.category === 'platform');

    return {
      enhancedProducts: productItems,
      platformFeatures: platformItems
    };
  }, [products, accountSlug]);

  // Get a summary of user's access with workspace awareness
  const getPermissionSummary = () => {
    const hasWorkspace = !!iqModulesData?.workspace_context?.workspace_id;

    // Count different module states
    const activeModules = enhancedProducts.filter(p => p.moduleState === 'active').length;
    const limitedAccessModules = enhancedProducts.filter(p => p.moduleState === 'limited_access').length;
    const partialAccessModules = enhancedProducts.filter(p => p.moduleState === 'partial_access').length;
    const noPermissionModules = enhancedProducts.filter(p => p.moduleState === 'no_permissions').length;
    const totalModules = enhancedProducts.length;
    const workspaceRequiredModules = enhancedProducts.filter(p => p.moduleState === 'workspace_required').length;
    const accessibleModules = activeModules + limitedAccessModules + partialAccessModules;

    if (!hasWorkspace && workspaceRequiredModules > 0) {
      return 'Workspace Setup Required';
    }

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
        {/* Enhanced Hero Section */}
        <div className="text-center py-2">
          <div className="inline-flex items-center gap-2 mb-2">
            {accountSlug?.toLowerCase() === 'gmrgroup' ? (
              <>
                <img
                  src="/GMRLogo.png"
                  alt="GMR Logo"
                  className="h-8 w-auto"
                />
                <h2 className="text-xl font-semibold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  Enterprise AI Platform
                </h2>
              </>
            ) : (
              <>
                <div className="p-1.5 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg">
                  <Brain className="h-5 w-5 text-primary" />
                </div>
                <h2 className="text-xl font-semibold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  {accountSlug?.toUpperCase() || 'PLATFORM'} – Enterprise AI Platform
                </h2>
              </>
            )}
          </div>
          <div className="flex items-center justify-center gap-2">
            <p className="text-sm text-muted-foreground">Welcome back, <span className="font-medium">{userName}</span></p>
            <Badge variant="secondary" className="text-xs">
              {getPermissionSummary()}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground/70 mt-1">
            {enhancedProducts.length > 0 ? (
              (() => {
                const hasWorkspace = !!iqModulesData?.workspace_context?.workspace_id;
                const workspaceRequiredCount = enhancedProducts.filter(p => p.moduleState === 'workspace_required').length;
                const activeCount = enhancedProducts.filter(p => p.moduleState === 'active').length;

                if (!hasWorkspace && workspaceRequiredCount > 0) {
                  return `Set up a workspace to access ${workspaceRequiredCount} product module${workspaceRequiredCount !== 1 ? 's' : ''}`;
                }

                if (activeCount === 0) {
                  return `${enhancedProducts.length} product module${enhancedProducts.length !== 1 ? 's' : ''} available - setup required`;
                }

                return (
                  <>You have access to {enhancedProducts.length} product{enhancedProducts.length !== 1 ? 's' : ''}
                    {activeCount < enhancedProducts.length && ` (${activeCount} active)`}
                    {platformFeatures && platformFeatures.length > 0 && ` and ${platformFeatures.length} platform feature${platformFeatures.length !== 1 ? 's' : ''}`}
                  </>
                );
              })()
            ) : (
              userPermissions.some(p => p.startsWith('account.') || p.startsWith('user.') || p.startsWith('role.') || p.startsWith('workspace.')) ?
                'You have administrative access to manage users, roles, and workspaces' :
                'Limited access - contact your administrator for additional permissions'
            )}
          </p>
        </div>


        {/* Workspace Setup Notice */}
        {iqModulesData && !iqModulesData.workspace_context?.workspace_id &&
          enhancedProducts.some(p => p.moduleState === 'workspace_required') && (
          <Card className="p-4 bg-purple-50 border-purple-200">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Building2 className="h-5 w-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-purple-900 mb-1">Workspace Required</h3>
                <p className="text-xs text-purple-700 mb-3">
                  Product modules require a workspace for organization and deployment. Set up your first workspace to access available modules.
                </p>
                {canEnableModules && (
                  <button
                    onClick={() => router.push(`/${accountSlug}/workspaces/create`)}
                    className="px-3 py-1.5 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 transition-colors"
                  >
                    Create Workspace
                  </button>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Products Section with Access Levels */}
        {!iqModulesData ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-muted-foreground">Loading modules...</div>
          </div>
        ) : enhancedProducts.length > 0 && (
          <div>
            <h3 className="text-xs font-medium text-muted-foreground uppercase mb-2">
              Product IQs
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {enhancedProducts.map((product) => {
                const Icon = product.icon;
                // Only clickable if backend explicitly says user can access
                const isClickable = product.canAccess === true;

                return (
                  <Card
                    key={product.id}
                    className={cn(
                      "p-3 transition-all relative group overflow-hidden",
                      isClickable ? "cursor-pointer hover:shadow-lg hover:scale-[1.02]" : "",
                      product.moduleState === 'active' ? "border-green-200 bg-gradient-to-br from-green-50/50 to-white hover:border-green-300" :
                      product.moduleState === 'setup_required' ? "border-blue-200 bg-gradient-to-br from-blue-50/50 to-white hover:border-blue-300" :
                      product.moduleState === 'workspace_required' ? "border-purple-200 bg-gradient-to-br from-purple-50/50 to-white hover:border-purple-300" :
                      product.moduleState === 'limited_access' ? "border-amber-200 bg-gradient-to-br from-amber-50/50 to-white hover:border-amber-300" :
                      product.moduleState === 'partial_access' ? "border-orange-200 bg-gradient-to-br from-orange-50/50 to-white hover:border-orange-300" :
                      product.moduleState === 'no_permissions' ? "border-gray-200 bg-gradient-to-br from-gray-50/50 to-white hover:border-gray-300" :
                      product.moduleState === 'coming_soon' ? "border-yellow-200 bg-gradient-to-br from-yellow-50/50 to-white hover:border-yellow-300" :
                      "border-gray-200 hover:border-gray-300"
                    )}
                    onClick={() => isClickable && handleTileClick(product.href)}
                  >
                    {/* Color accent bar at top */}
                    <div className={cn(
                      "absolute top-0 left-0 right-0 h-0.5",
                      product.moduleState === 'active' ? "bg-green-500" :
                      product.moduleState === 'setup_required' ? "bg-blue-500" :
                      product.moduleState === 'workspace_required' ? "bg-purple-500" :
                      product.moduleState === 'limited_access' ? "bg-amber-500" :
                      product.moduleState === 'partial_access' ? "bg-orange-500" :
                      product.moduleState === 'no_permissions' ? "bg-gray-400" :
                      product.moduleState === 'coming_soon' ? "bg-yellow-500" :
                      "bg-gray-300"
                    )} />

                    {/* Minimal header with icon and title */}
                    <div className="flex items-start justify-between mb-2 mt-1">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "p-1 rounded",
                          product.moduleState === 'active' ? "bg-green-100" :
                          product.moduleState === 'setup_required' ? "bg-blue-100" :
                          product.moduleState === 'workspace_required' ? "bg-purple-100" :
                          product.moduleState === 'limited_access' ? "bg-amber-100" :
                          product.moduleState === 'partial_access' ? "bg-orange-100" :
                          product.moduleState === 'no_permissions' ? "bg-gray-100" :
                          product.moduleState === 'coming_soon' ? "bg-yellow-100" :
                          "bg-gray-100"
                        )}>
                          <Icon className={cn(
                            "h-3.5 w-3.5",
                            product.moduleState === 'active' ? "text-green-600" :
                            product.moduleState === 'setup_required' ? "text-blue-600" :
                            product.moduleState === 'workspace_required' ? "text-purple-600" :
                            product.moduleState === 'limited_access' ? "text-amber-600" :
                            product.moduleState === 'partial_access' ? "text-orange-600" :
                            product.moduleState === 'no_permissions' ? "text-gray-500" :
                            product.moduleState === 'coming_soon' ? "text-yellow-600" :
                            "text-gray-500"
                          )} />
                        </div>
                        <h4 className="font-medium text-sm text-gray-900">{product.title}</h4>
                      </div>
                      <Badge
                        variant="secondary"
                        className={cn(
                          "text-[10px] px-1.5 py-0.5 border",
                          product.moduleState === 'active' ? "bg-green-100 text-green-700 border-green-200" :
                          product.moduleState === 'setup_required' ? "bg-blue-100 text-blue-700 border-blue-200" :
                          product.moduleState === 'workspace_required' ? "bg-purple-100 text-purple-700 border-purple-200" :
                          product.moduleState === 'limited_access' ? "bg-amber-100 text-amber-700 border-amber-200" :
                          product.moduleState === 'partial_access' ? "bg-orange-100 text-orange-700 border-orange-200" :
                          product.moduleState === 'no_permissions' ? "bg-gray-100 text-gray-600 border-gray-200" :
                          product.moduleState === 'coming_soon' ? "bg-yellow-100 text-yellow-700 border-yellow-200" :
                          "bg-gray-100 text-gray-600 border-gray-200"
                        )}
                        title={
                          product.moduleState === 'active' ? "Module is active and accessible" :
                          product.moduleState === 'setup_required' ? "Module needs configuration" :
                          product.moduleState === 'workspace_required' ? "Create a workspace first" :
                          product.moduleState === 'not_enabled' ? "Module is not enabled" :
                          product.moduleState === 'no_permissions' ? "You don't have required permissions" :
                          product.badge
                        }
                      >
                        {product.badge}
                      </Badge>
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{product.desc}</p>


                    {/* Single action button or message based on state */}
                    {product.moduleState === 'not_enabled' && product.canActivate === true && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/${accountSlug}/account/workspaces?action=create&module=${product.id}`);
                        }}
                        className="mt-2 w-full px-2 py-1.5 bg-gradient-to-r from-primary to-primary/80 text-white text-[11px] font-medium rounded shadow-sm hover:shadow-md hover:from-primary/90 hover:to-primary/70 transition-all"
                      >
                        Enable Module
                      </button>
                    )}

                    {/* Show "Contact admin" only if no other action is available */}
                    {product.canAccess === false &&
                     product.moduleState !== 'coming_soon' &&
                     !(product.moduleState === 'not_enabled' && product.canActivate === true) &&
                     !(product.moduleState === 'setup_required' && product.canSetup === true) &&
                     product.moduleState !== 'workspace_required' && (
                      <div className="flex items-center justify-center gap-1 text-[10px] text-gray-500 mt-2">
                        <Lock className="h-3 w-3" />
                        <span>Contact admin for access</span>
                      </div>
                    )}

                    {product.moduleState === 'setup_required' && product.canSetup === true && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/${accountSlug}/getting-started/${product.id}`);
                        }}
                        className="mt-2 w-full px-2 py-1.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-[11px] font-medium rounded shadow-sm hover:shadow-md hover:from-blue-700 hover:to-blue-600 transition-all"
                      >
                        Configure
                      </button>
                    )}

                    {product.moduleState === 'workspace_required' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/${accountSlug}/account/workspaces?action=create&module=${product.id}`);
                        }}
                        className="mt-2 w-full px-2 py-1.5 bg-gradient-to-r from-purple-600 to-purple-500 text-white text-[11px] font-medium rounded shadow-sm hover:shadow-md hover:from-purple-700 hover:to-purple-600 transition-all"
                      >
                        Create Workspace
                      </button>
                    )}

                    {product.moduleState === 'coming_soon' && (
                      <div className="flex items-center justify-center gap-1 text-[10px] text-yellow-600 mt-2">
                        <Clock className="h-3 w-3" />
                        <span className="font-medium">Coming Soon</span>
                      </div>
                    )}

                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Platform Features Section */}
        {platformFeatures?.length > 0 && (
          <>
            {/* Core Platform */}
            {platformFeatures.filter(p => p.layer === 'essentials').length > 0 && (
              <TileGrid
                title="Core Platform"
                items={platformFeatures.filter(p => p.layer === 'essentials').map((item) => ({
                  href: `${accountSlug}${item.href}`,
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
                  href: `${accountSlug}${item.href}`,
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

            {/* Integrations */}
            {platformFeatures.filter(p => p.layer === 'integrations').length > 0 && (
              <TileGrid
                title="Integrations & Insights"
                items={platformFeatures.filter(p => p.layer === 'integrations').map((item) => ({
                  href: `${accountSlug}${item.href}`,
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
        {enhancedProducts.length === 0 && (!platformFeatures || platformFeatures.length === 0) && (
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
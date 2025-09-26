'use client';

import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { useAuth } from '@/src/providers/AuthContext';
import { useWorkspace } from '@/src/providers/WorkspaceContext';
import { IQPanelView, TileGrid, Badge, Card, Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@synteraiq/design-system';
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
  const { user, iqModules: iqModulesData, refreshIQModules } = useAuth();
  const { userPermissions } = usePermissions();
  const { currentWorkspace, availableWorkspaces, switchWorkspace, isModuleEnabled } = useWorkspace();
  const [accountSlug, setAccountSlug] = useState<string>('');

  // Check if user can enable modules (has workspace.create or workspace.update)
  const canEnableModules = userPermissions.includes('workspace.create') || userPermissions.includes('workspace.update');

  // Check if user has admin permissions (account, user, role, workspace management)
  const hasAdminPermissions = userPermissions.some(p =>
    p.startsWith('account.') ||
    p.startsWith('user.') ||
    p.startsWith('role.') ||
    p.startsWith('workspace.')
  );

  // Get account slug from workspace context or user
  useEffect(() => {
    if (iqModulesData?.workspace_context?.account_slug) {
      setAccountSlug(iqModulesData.workspace_context.account_slug);
    } else if (user) {
      setAccountSlug(user.account_slug || '');
    }
  }, [user, iqModulesData]);

  // Refresh IQ modules catalog when component mounts or gains focus
  // This ensures we always have the latest module states after enabling/disabling modules
  useEffect(() => {
    // Refresh on mount
    refreshIQModules();

    // Also refresh when window regains focus (user returning from another tab)
    const handleFocus = () => {
      refreshIQModules();
    };

    window.addEventListener('focus', handleFocus);

    // Cleanup
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [refreshIQModules]); // Only run on mount/unmount and when refreshIQModules changes

  // Refresh when workspace changes
  useEffect(() => {
    if (currentWorkspace) {
      refreshIQModules();
    }
  }, [currentWorkspace, refreshIQModules]);

  // Removed automatic redirect - let users stay on landing page
  // Users can navigate to specific modules via tiles or quick actions

  // No fallback needed - we get modules from auth

  // Process modules from auth data with workspace awareness
  const products = useMemo(() => {
    if (!iqModulesData?.modules) return [];

    const currentWorkspaceId = currentWorkspace?.id || iqModulesData.workspace_context?.workspace_id;

    // Filter modules based on current workspace's enabled modules if workspace is selected
    const filteredModules = currentWorkspace
      ? iqModulesData.modules.filter(module => {
          // Platform modules are always visible for admins
          if (module.category === 'platform' && hasAdminPermissions) return true;
          // Product modules should be filtered by workspace's enabled modules
          if (module.category === 'product') {
            return isModuleEnabled(module.slug) || isModuleEnabled(module.id);
          }
          return true;
        })
      : iqModulesData.modules;

    // Process filtered modules (both product and platform)
    return filteredModules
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

        // Check if module is deployed in any workspace
        const hasDeployments = module.deployments && module.deployments.length > 0;

        // Use backend flags to determine state (backend-controlled)
        if (module.status === 'coming_soon') {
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
  }, [iqModulesData, currentWorkspace, hasAdminPermissions, isModuleEnabled, userPermissions]);

  // Enhance tiles with proper hrefs and separate by category
  const { enhancedProducts, platformFeatures } = useMemo(() => {
    const allProducts = products.map(product => ({
      ...product,
      href: product.href.startsWith('/') ? `${accountSlug}${product.href}` : product.href,
    }));

    // Separate products from platform features
    const productItems = allProducts.filter(p => p.category === 'product');
    // Show platform features for account admins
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
        {/* Compact Hero Section */}
        <div className="text-center py-1">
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
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-2">
              <p className="text-sm text-muted-foreground">
                Welcome back, <span className="font-medium">{userName}</span>
                {user?.roles && user.roles.length > 0 && (
                  <span className="text-muted-foreground/80">
                    {' · '}
                    {user.roles.map(role =>
                      role.split('_').map(word =>
                        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                      ).join(' ')
                    ).join(', ')}
                  </span>
                )}
              </p>
              {(() => {
                const activeCount = enhancedProducts.filter(p => p.moduleState === 'active').length;
                const summary = getPermissionSummary();
                // Only show badge if there's meaningful information to display
                if (activeCount > 0 || summary === 'Full Access' || summary.includes('accessible')) {
                  return (
                    <Badge variant="secondary" className="text-xs">
                      {summary}
                    </Badge>
                  );
                }
                return null;
              })()}
            </div>

            {/* Workspace Selector */}
            {availableWorkspaces.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Workspace:</span>
                <Select value={currentWorkspace?.id || ''} onValueChange={switchWorkspace}>
                  <SelectTrigger className="h-8 w-[200px] text-xs">
                    <SelectValue placeholder="Select workspace">
                      {currentWorkspace ? (
                        <div className="flex items-center gap-1.5">
                          <Building2 className="h-3 w-3" />
                          <span>{currentWorkspace.name}</span>
                          {currentWorkspace.is_default && (
                            <Badge variant="secondary" className="text-[9px] px-1 py-0 h-3.5 ml-1">
                              Default
                            </Badge>
                          )}
                        </div>
                      ) : (
                        'Select workspace'
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {availableWorkspaces.map(ws => (
                      <SelectItem key={ws.id} value={ws.id} className="text-xs">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-3 w-3" />
                          <span>{ws.name}</span>
                          {ws.is_default && (
                            <Badge variant="secondary" className="text-[9px] px-1 py-0 h-3.5 ml-1">
                              Default
                            </Badge>
                          )}
                          {ws.member_count && (
                            <span className="text-[10px] text-muted-foreground ml-auto">
                              {ws.member_count} members
                            </span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {canEnableModules && (
                  <button
                    onClick={() => router.push(`/${accountSlug}/account/workspaces/create`)}
                    className="p-1.5 hover:bg-accent rounded-md transition-colors"
                    title="Create New Workspace"
                  >
                    <Plus className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>


        {/* Workspace Setup Notice */}
        {iqModulesData && !iqModulesData.workspace_context?.workspace_id &&
          false && (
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
                          product.moduleState === 'limited_access' ? "bg-amber-100 text-amber-700 border-amber-200" :
                          product.moduleState === 'partial_access' ? "bg-orange-100 text-orange-700 border-orange-200" :
                          product.moduleState === 'no_permissions' ? "bg-gray-100 text-gray-600 border-gray-200" :
                          product.moduleState === 'coming_soon' ? "bg-yellow-100 text-yellow-700 border-yellow-200" :
                          "bg-gray-100 text-gray-600 border-gray-200"
                        )}
                        title={
                          product.moduleState === 'active' ? "Module is active and accessible" :
                          product.moduleState === 'setup_required' ? "Module needs configuration" :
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
                     (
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

                    {false && (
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

        {/* Platform Features Section - Only for users with admin permissions */}
        {hasAdminPermissions && platformFeatures?.length > 0 && (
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

            {/* Integrations */}
            {platformFeatures.filter(p => p.layer === 'integrations').length > 0 && (
              <TileGrid
                title="Integrations & Insights"
                items={platformFeatures.filter(p => p.layer === 'integrations').map((item) => ({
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
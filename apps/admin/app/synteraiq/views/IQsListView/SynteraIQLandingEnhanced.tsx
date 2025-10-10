'use client';

import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { useAuth } from '@/src/providers/AuthContext';
import { IQPanelView, TileGrid, Badge, Card, Button, Select, SelectTrigger, SelectContent, SelectItem, SelectValue, useIqPanel, Alert, AlertDescription } from '@synteraiq/design-system';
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

  // Initialize default workspace selection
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

  // Check if user has account-level admin permissions (define early for auto-navigate)
  // Account admins can:
  // 1. Create/manage workspaces (workspace.create or workspace.delete)
  // 2. Manage all users (user.create AND user.delete)
  // 3. Manage roles (role.create or role.assign)
  const hasAdminPermissions = useMemo(() => {
    const canManageWorkspaces = userPermissions.includes('workspace.create') || 
                                 userPermissions.includes('workspace.delete');
    const canManageAllUsers = userPermissions.includes('user.create') && 
                              userPermissions.includes('user.delete');
    const canManageRoles = userPermissions.includes('role.create') || 
                           userPermissions.includes('role.assign');
    
    // User is an account admin if they can manage workspaces OR (manage users AND roles)
    return canManageWorkspaces || (canManageAllUsers && canManageRoles);
  }, [userPermissions]);

  // AUTO-NAVIGATE: Non-admins go directly to their default workspace landing (only on first login)
  useEffect(() => {
    if (!accountSlug || !selectedWorkspaceSlug || !user) return;
    
    // Use user-specific key to track auto-navigation (use email as unique identifier)
    const autoNavKey = `hasAutoNavigated_${user.email}`;
    const hasAutoNavigated = sessionStorage.getItem(autoNavKey) === 'true';
    
    // Only auto-navigate for non-admins, and only once per session
    if (!hasAdminPermissions && !hasAutoNavigated && workspaces.length > 0) {
      // Navigate to default workspace landing instead of staying on main landing
      const defaultWorkspace = workspaces.find((w: any) => 
        String(w.id) === String((user as any)?.default_workspace_id)
      ) || workspaces[0];
      
      if (defaultWorkspace?.slug) {
        // Mark that we've auto-navigated in this session for this user
        sessionStorage.setItem(autoNavKey, 'true');
        router.push(`/${accountSlug}/account/workspaces/${defaultWorkspace.slug}`);
      }
    }
  }, [accountSlug, selectedWorkspaceSlug, hasAdminPermissions, workspaces, user, router]);

  // No fallback needed - we get modules from auth

  // Process modules - SIMPLIFIED: Trust backend, minimal frontend logic
  const products = useMemo(() => {
    if (!effectiveIqModules?.modules) return [];

    return (effectiveIqModules.modules as ModuleItem[]).map((module: ModuleItem) => {
      const IconComponent = iconMap[module.icon] || Brain;

      // SIMPLIFIED: Trust backend flags for state
      let moduleState = 'active';
      let stateMessage = '';

      // Simple state determination based on backend flags
      if (module.status === 'coming_soon') {
        moduleState = 'coming_soon';
        stateMessage = 'Coming Soon';
      } else if (module.can_access === false) {
        moduleState = 'no_access';
        stateMessage = 'No Access';
      } else if (module.setup_required) {
        moduleState = 'setup_required';
        stateMessage = 'Setup Required';
      } else if (module.can_access === true) {
        moduleState = 'active';
        stateMessage = 'Active';
      }

      // SIMPLIFIED: Build href - trust backend slug
      let moduleHref = module.slug;
      
      // For workspace-required modules, route through first available workspace
      if (module.requires_workspace && workspaces.length > 0) {
        const targetWorkspace = workspaces[0]?.slug;
        if (targetWorkspace) {
          // Format: /account/workspaces/{workspace-slug}/{module-slug}
          // Module slug already has the domain path (e.g., "finance/capex")
          const cleanSlug = module.slug.replace(/^\//, '');
          moduleHref = `/account/workspaces/${targetWorkspace}/${cleanSlug}`;
        }
      } else if (!module.slug.startsWith('/')) {
        // For non-workspace modules, ensure leading slash
        moduleHref = `/${module.slug}`;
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
        status: module.status,
        category: module.category || 'product',
        layer: module.layer,
        domain: module.domain,
        canAccess: module.can_access || false,
        requiresWorkspace: module.requires_workspace || false
      };
    });
  }, [effectiveIqModules, workspaces]);

  // SIMPLIFIED: Separate products from platform, add account slug to hrefs
  const { enhancedProducts, platformFeatures } = useMemo(() => {
    const allProducts = products.map(product => ({
      ...product,
      // Add account slug if href doesn't already have it
      href: product.href.startsWith('/') ? `/${accountSlug}${product.href}` : product.href
    }));

    return {
      enhancedProducts: allProducts.filter(p => p.category === 'product'),
      platformFeatures: allProducts.filter(p => p.category === 'platform')
    };
  }, [products, accountSlug]);

  // Group products by workspace - ONLY show enabled products
  const productsByWorkspace = useMemo(() => {
    const grouped: Record<string, typeof enhancedProducts> = {};
    
    enhancedProducts.forEach(product => {
      // Extract workspace slug from href: /account/workspaces/{workspace-slug}/...
      const match = product.href.match(/\/workspaces\/([^\/]+)\//);
      const workspaceSlug = match ? match[1] : 'account';
      
      // Find the corresponding workspace
      const workspace = workspaces.find((w: any) => w.slug === workspaceSlug);
      
      // Only include products that are enabled in this workspace
      if (workspace && workspace.enabled_modules) {
        const isEnabled = workspace.enabled_modules[product.id] === true;
        
        if (isEnabled) {
          if (!grouped[workspaceSlug]) {
            grouped[workspaceSlug] = [];
          }
          grouped[workspaceSlug].push(product);
        }
      }
    });
    
    return grouped;
  }, [enhancedProducts, workspaces]);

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
                }
              ]}
            >
              {/* Empty body - we're only using the quickActions slot to render under the chat area */}
              <div />
            </IQPanelView>

            {/* Products Grouped by Workspace - Direct Access */}
            {Object.keys(productsByWorkspace).length > 0 && (
              <div className="space-y-6">
                {Object.entries(productsByWorkspace).map(([workspaceSlug, products]) => {
                  const workspace = workspaces.find((w: any) => w.slug === workspaceSlug);
                  const workspaceName = workspace?.name || workspaceSlug;
                  
                  return (
                    <div key={workspaceSlug}>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-muted-foreground uppercase">{workspaceName}</h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}`)}
                        >
                          View Workspace <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {products.map(product => {
                          const Icon = product.icon;
                          const isActive = product.moduleState === 'active';
                          
                          return (
                            <Card
                              key={product.id}
                              className="p-3 cursor-pointer hover:shadow-md transition-shadow"
                              onClick={() => router.push(product.href)}
                            >
                              <div className="flex items-start gap-3">
                                <span className="inline-flex items-center justify-center h-10 w-10 rounded-md bg-primary/10">
                                  <Icon className="h-5 w-5 text-primary" />
                                </span>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-medium truncate">{product.title}</h4>
                                    {isActive && (
                                      <span className="h-2 w-2 rounded-full bg-green-500" title="Active" />
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground line-clamp-1">{product.desc}</p>
                                </div>
                              </div>
                            </Card>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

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
                  <div className="text-xs text-muted-foreground truncate">Access and manage workspaces</div>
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
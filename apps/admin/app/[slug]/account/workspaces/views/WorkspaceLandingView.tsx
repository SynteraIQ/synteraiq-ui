'use client';

import { useMemo, useCallback } from 'react';
import { IQPanelView } from '@synteraiq/design-system';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { useRouter } from 'next/navigation';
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
  Search
} from 'lucide-react';
import { useFetchIQModules } from '@/src/features/workspace/api/use-fetch-iq-modules';

type WorkspaceLandingViewProps = {
  accountSlug: string;
  workspaceSlug: string;
};

export default function WorkspaceLandingView({ accountSlug, workspaceSlug }: WorkspaceLandingViewProps) {
  const router = useRouter();
  const { data, isLoading, isError } = useFetchIQModules(workspaceSlug);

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

  const isProductModule = (m: any): boolean => {
    const id = String(m?.id || '').toLowerCase();
    const category = String(m?.category || '').toLowerCase();
    const layer = m?.layer ?? null;
    // Treat as product if explicitly labeled, has no platform layer, or matches known product ids
    return category === 'product' || layer == null || ['capex', 'field', 'fieldiq', 'capexiq'].includes(id);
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
        Icon: iconMap[m.icon] || Brain,
        enabled: Boolean(m.enabled || m.is_deployed || m.enabled_in_current_workspace),
        status: m.status ? String(m.status) : undefined,
        canAccess: typeof m.can_access === 'boolean' ? Boolean(m.can_access) : undefined,
        setupRequired: Boolean(m.setup_required),
        domain: String(m.domain || '')
      }));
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
    // Account stays at account level
    if (id === 'account' || slug === 'account') {
      return `/${accountSlug}/account`;
    }
    const base = slug ? (slug.startsWith('/') ? slug : `/${slug}`) : '/';
    // Workspace-scoped path for product/platform modules
    return `/${accountSlug}/account/workspaces/${workspaceSlug}${base}`;
  }, [accountSlug, workspaceSlug]);

  return (
    <IQPanelWrapper>
      <IQPanelView
        inputPlaceholder={accountSlug?.toLowerCase() === 'gmrgroup'
          ? 'Ask GMR anything or type a command.'
          : `Ask ${accountSlug?.toUpperCase() || 'the platform'} anything or type a command.`}
      >
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          {isLoading && (
            <div className="text-sm text-muted-foreground">Loading workspace modules...</div>
          )}
          {isError && (
            <div className="text-sm text-destructive">Failed to load IQ modules for this workspace.</div>
          )}
        {!isLoading && !isError && (
          <div className="space-y-6">
          
            {/* Products */}
            <div>
              <h3 className="text-xs font-medium text-muted-foreground uppercase mb-1">Products</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {/* Group by domain */}
                {Object.entries(
                  productModules.reduce((acc: Record<string, ProductItem[]>, item: any) => {
                    const domain = item.domain || 'general';
                    (acc[domain] = acc[domain] || []).push(item);
                    return acc;
                  }, {})
                ).map(([domain, items]) => (
                  <div key={domain} className="border rounded-md p-2 bg-white">
                    <div className="text-[11px] font-medium text-muted-foreground mb-1 capitalize">{domain}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map(({ id, slug, name, desc, Icon, enabled, status, canAccess }) => {
                        const isDisabled = (status && status !== 'active') || canAccess === false;
                        return (
                  <button
                    key={id}
                    onClick={() => router.push(getModuleHref(id, slug))}
                          className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full border bg-white text-[12px] leading-none select-none transition ${isDisabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : 'hover:bg-muted/50'}`}
                    aria-label={`Open ${name}`}
                          aria-disabled={isDisabled}
                  >
                    <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-muted/60">
                      <Icon className="h-3 w-3" />
                    </span>
                    <span className="truncate max-w-[260px]" title={`${name} — ${desc}`}>{name} — {desc}</span>
                    <span className={`h-2 w-2 rounded-full ${enabled ? 'bg-emerald-500' : 'bg-muted-foreground/50'}`} />
                        </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                {productModules.length === 0 && (
                  <div className="text-sm text-muted-foreground">No product modules available.</div>
                )}
              </div>
            </div>
              {/* Workspace Management */}
              <div>
              <h3 className="text-xs font-medium text-muted-foreground uppercase mb-1">Workspace Management</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button onClick={() => router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}/settings`)} className="text-left border rounded-md p-3 bg-white flex items-start gap-3 hover:bg-muted/40 transition">
                  <span className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-muted/60">
                    <Edit className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-sm font-medium">Settings</div>
                    <div className="text-xs text-muted-foreground">Workspace configuration</div>
                  </div>
                </button>
                <button onClick={() => router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}/members`)} className="text-left border rounded-md p-3 bg-white flex items-start gap-3 hover:bg-muted/40 transition">
                  <span className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-muted/60">
                    <Users className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-sm font-medium">Members</div>
                    <div className="text-xs text-muted-foreground">Invite and manage users</div>
                  </div>
                </button>
                <button onClick={() => router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}/departments`)} className="text-left border rounded-md p-3 bg-white flex items-start gap-3 hover:bg-muted/40 transition">
                  <span className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-muted/60">
                    <Grid3x3 className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-sm font-medium">Departments</div>
                    <div className="text-xs text-muted-foreground">Organize teams and access</div>
                  </div>
                </button>
              </div>
            </div>
            {/* Platform Sections */}
            {/* Core Platform */}
            {platformModules.filter(p => p.layer === 'essentials').length > 0 && (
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
            )}

            {/* Automation */}
            {platformModules.filter(p => p.layer === 'productivity').length > 0 && (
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
            )}

            {/* Integrations & Insights */}
            {platformModules.filter(p => p.layer === 'integrations' || p.layer === 'extend').length > 0 && (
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
            )}
          </div>
        )}
        </div>
      </IQPanelView>
    </IQPanelWrapper>
  );
}



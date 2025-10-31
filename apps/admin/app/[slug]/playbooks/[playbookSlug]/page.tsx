'use client';

import React from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { IQPanel, IQPanelViewType, IQPanelView, getPlaybookColors, PlaybookSubNavWithDropdown } from '@synteraiq/design-system';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { Sparkles, Zap, TrendingUp } from 'lucide-react';
import { getPlaybookSubMenuTabsV2 } from '@/src/config/playbook-navigation-v2';
import { usePlaybookFromRoute } from '@/src/hooks/usePlaybookFromRoute';

/**
 * Playbook Landing/Dashboard Page
 *
 * URL: /{slug}/playbooks/{playbookSlug}
 *
 * This is a placeholder dashboard that will be enhanced with:
 * - Real-time metrics
 * - Quick actions
 * - Recent activity
 * - Key insights
 */
export default function PlaybookDashboard() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const playbookSlug = params?.playbookSlug as string;
  const slug = params?.slug as string;

  // Get playbook data
  const { playbook } = usePlaybookFromRoute();

  // Use fetched playbook or fallback to CapEx default
  // This prevents submenu from disappearing when API is slow or fails
  const effectivePlaybook = playbook || {
    id: 'capex-fallback',
    account_id: '',
    name: 'AI CapEx Assistant',
    code: 'CAPEX',
    slug: 'capex',
    version: '1.0',
    domain: 'finance',
    description: 'Capital Expenditure Management',
    is_custom: false,
    status: 'active',
    manifest: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  // Get playbook-specific colors
  const colors = getPlaybookColors(effectivePlaybook.code.toLowerCase());

  // Get tabs for submenu
  const tabs = getPlaybookSubMenuTabsV2(effectivePlaybook.code);

  const views: IQPanelViewType[] = [
    {
      id: 'dashboard',
      mainComponent: (
        <IQPanelView>
          {/* Playbook Submenu */}
          {tabs.length > 0 && (
            <PlaybookSubNavWithDropdown
              playbook={{
                name: effectivePlaybook.name,
                slug: effectivePlaybook.slug,
                color: colors.hex,
              }}
              tabs={tabs}
              baseHref={`/${slug}/playbooks/${playbookSlug}`}
              currentPath={pathname}
              onNavigate={(path) => router.push(path)}
            />
          )}
          <DashboardContent playbookSlug={playbookSlug} colors={colors} />
        </IQPanelView>
      ),
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}

/**
 * Dashboard Content Component
 */
function DashboardContent({ playbookSlug, colors }: { playbookSlug: string; colors: import('@synteraiq/design-system').PlaybookColorScheme }) {
  return (
    <div className="p-6 space-y-6">
      {/* Welcome Section */}
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
          <Sparkles className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-semibold mb-2">
          Welcome to {formatPlaybookName(playbookSlug)}
        </h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Your AI-powered assistant for streamlined workflows and intelligent automation.
        </p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <QuickStatCard
          icon={<Zap className="w-5 h-5" />}
          title="Active Workflows"
          value="Coming Soon"
          description="Real-time workflow status"
          color={colors.hex}
        />
        <QuickStatCard
          icon={<TrendingUp className="w-5 h-5" />}
          title="Recent Activity"
          value="Coming Soon"
          description="Latest updates and actions"
          color={colors.hex}
        />
        <QuickStatCard
          icon={<Sparkles className="w-5 h-5" />}
          title="AI Insights"
          value="Coming Soon"
          description="Intelligent recommendations"
          color={colors.hex}
        />
      </div>

      {/* Navigation Helper */}
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        <p className="text-sm text-muted-foreground">
          <strong>Note:</strong> This is a new path-based routing structure. Use the navigation
          tabs above to access different sections of {formatPlaybookName(playbookSlug)}.
        </p>
      </div>
    </div>
  );
}

/**
 * Quick Stat Card Component
 */
interface QuickStatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  description: string;
  color: string;
}

function QuickStatCard({ icon, title, value, description, color }: QuickStatCardProps) {
  return (
    <div className="bg-card rounded-lg p-4 border border-border hover:border-primary/50 transition-colors">
      <div className="flex items-start gap-3">
        <div
          className="flex items-center justify-center w-10 h-10 rounded-lg"
          style={{ backgroundColor: `${color}15` }}
        >
          <div style={{ color }}>{icon}</div>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-muted-foreground mb-1">{title}</h3>
          <p className="text-xl font-semibold mb-1">{value}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Format playbook slug for display
 * e.g., 'capex-general' -> 'CapEx (General)'
 */
function formatPlaybookName(slug: string): string {
  const parts = slug.split('-');
  const base = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);

  if (parts.length > 1) {
    const suffix = parts
      .slice(1)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(' ');
    return `${base} (${suffix})`;
  }

  return base;
}

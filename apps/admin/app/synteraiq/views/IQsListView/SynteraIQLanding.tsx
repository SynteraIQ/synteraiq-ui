'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, Badge, HeaderV2, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import {
  BookOpenCheck,
  Workflow,
  ShieldCheck,
  Shield,
  BarChart3,
  Brain,
  MapPin,
  Users,
  Rocket,
  TrendingUp,
} from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState';
import { useHasWorkspaces } from '@/src/features/workspace/hooks/useWorkspaces';
import { useAuth } from '@/src/providers/AuthContext';

// IQ Module tile component
function IQModuleTile({
  href,
  title,
  desc,
  bullets,
  icon: Icon,
  badge,
  disabled = false
}: {
  href: string;
  title: string;
  desc: string;
  bullets: string[];
  icon: React.ComponentType<any>;
  badge?: string;
  disabled?: boolean;
}) {
  const content = (
    <Card className={`h-full transition-all group ${disabled
      ? 'opacity-50 bg-muted/20'
      : badge === 'Active'
        ? 'hover:shadow-md hover:border-primary/50 hover:bg-primary/5'
        : 'hover:shadow-sm hover:border-primary/20'
      }`}>
      <div className="p-3">
        <div className="flex items-start gap-2.5 mb-2">
          <div className={`p-1.5 rounded-lg transition-colors ${badge === 'Active'
            ? 'bg-gradient-to-br from-primary/20 to-primary/10'
            : 'bg-muted'
            }`}>
            <Icon className={`w-4 h-4 ${badge === 'Active' ? 'text-primary' : 'text-muted-foreground'}`} />
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-1.5 mb-0.5">
              <h3 className="text-xs font-semibold text-foreground flex-shrink-0">{title}</h3>
              {badge && (
                <Badge
                  variant={badge === 'Active' ? 'default' : 'outline'}
                  className={`text-xs px-1.5 py-0.5 whitespace-nowrap flex-shrink-0 ${badge === 'Active' ? '' : 'border-muted-foreground/30'
                    }`}
                >
                  {badge === 'Active' ? '✓ Active' : badge}
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
          </div>
        </div>
        <div className="space-y-1 pl-8">
          {bullets.slice(0, 2).map((bullet, i) => (
            <div key={i} className="text-xs text-muted-foreground flex items-start gap-1">
              <span className="text-primary/60 mt-0.5">›</span>
              <span>{bullet}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );

  if (disabled) {
    return <div className="cursor-not-allowed">{content}</div>;
  }

  return (
    <Link href={href} className="block">
      {content}
    </Link>
  );
}

// Main Landing Component
export function SynteraIQLanding({ userName = 'User' }: { userName?: string }) {
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const { SidebarButton } = useIqPanel();
  const { hasWorkspaces, isLoading } = useHasWorkspaces();
  const { user } = useAuth();
  const [accountSlug, setAccountSlug] = useState<string>('');

  // Get account slug from localStorage
  useEffect(() => {
    if (user) {
      setAccountSlug(user.account_slug || '');
    }
  }, [user]);


  const quickActions = [
    // KnowledgeIQ quick actions
    {
      id: 'open-knowledge',
      label: '📚 Open KnowledgeIQ',
      href: `${accountSlug}/knowledge`,
      userPrompt: 'Open KnowledgeIQ',
      description: 'Access document management',
    },
    {
      id: 'upload-document',
      label: '⬆️ Upload Document',
      href: `${accountSlug}/knowledge/train`,
      userPrompt: 'Upload a new document',
      description: 'Add documents to KnowledgeIQ',
    },
    {
      id: 'knowledge-search',
      label: '🔍 Search Documents',
      href: `${accountSlug}/knowledge/search`,
      userPrompt: 'Search documents',
      description: 'Find information in KnowledgeIQ',
    },
    // CapEx quick actions
    {
      id: 'go-to-capex',
      label: '💰 Go to CapEx',
      href: `${accountSlug}/finance/capex`,
      userPrompt: 'Take me to the CapEx page',
      description: 'Navigate to Capital Expenditure management',
    },
    {
      id: 'view-proposals',
      label: '📋 View Proposals',
      href: `${accountSlug}/finance/capex/proposals`,
      userPrompt: 'Show me all proposals',
      description: 'Browse all CapEx proposals',
    },
    {
      id: 'help',
      label: '❓ Get Help',
      userPrompt: 'How can I get started with SynteraIQ?',
      description: 'Get help and guidance',
    },
  ];

  return (
    <IQPanelView
      quickActions={quickActions} inputPlaceholder="Ask SynteraIQ anything or type 'take me to capex'..."
    >
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        rightElements={<SidebarButton />}
      />

      {/* Show empty state if no workspaces */}
      {!isLoading && !hasWorkspaces ? (
        <EmptyWorkspaceState
          userName={userName}
          onCreateWorkspace={() => {
            const path = accountSlug ? `/${accountSlug}/account/workspace?action=create` : '/account/workspace?action=create';
            router.push(path);
          }}
        />
      ) : (
        <div className="container mx-auto px-4 py-1 space-y-3 max-w-7xl">

          {/* Hero Section - Center Aligned */}
          <div className="text-center py-4">
            <div className="inline-flex items-center gap-2 mb-3">
              <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg">
                <Brain className="h-5 w-5 text-primary" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                SynteraIQ
              </h1>
            </div>
            <p className="text-sm font-medium text-foreground">Intelligent Enterprise Platform</p>
            <p className="text-xs text-muted-foreground mt-1">AI-powered business automation and intelligence</p>
          </div>
        {/* Hero Section - Center Aligned */}
        <div className="text-center py-4">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg">
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              SynteraIQ
            </h1>
          </div>
          <p className="text-sm font-medium text-foreground">Execute with Intelligence</p>
          <p className="text-xs text-muted-foreground mt-1">AI agents work with your permissions</p>
          <div className="mt-3">
            <Badge variant="outline" className="text-xs">
              Role: {userRole}
            </Badge>
          </div>
        </div>

          {/* Core Modules */}
          <div>
            <h3 className="text-xs font-medium text-foreground mb-2">Core Modules</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <IQModuleTile
                href={`${accountSlug}/knowledge`}
                title="KnowledgeIQ"
                desc="Enterprise document intelligence"
                bullets={["Document management", "AI-powered search", "Smart Q&A"]}
                icon={BookOpenCheck}
                badge="Active"
                disabled={false}
              />
              <IQModuleTile
                href={`${accountSlug}/account/compliance`}
                title="GovernanceIQ"
                desc="Governance & compliance"
                bullets={["RBAC management", "Audit trails", "Policy enforcement"]}
                icon={ShieldCheck}
                badge="Active"
              />
              <IQModuleTile
                href="/workflow"
                title="WorkflowIQ"
                desc="Intelligent process automation"
                bullets={["Visual workflow designer", "AI optimization", "Real-time monitoring"]}
                icon={Workflow}
                badge="Coming Soon"
                disabled={true}
              />
              <IQModuleTile
                href="/insights"
                title="InsightsIQ"
                desc="Real-time business intelligence"
                bullets={["Predictive analytics", "Custom dashboards", "AI insights"]}
                icon={BarChart3}
                badge="Coming Soon"
                disabled={true}
              />

            </div>
          </div>

          {/* Platform Intelligence */}
          <div>
            <h3 className="text-xs font-medium text-foreground mb-2">Platform Intelligence</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <IQModuleTile
                href="/integration"
                title="IntegrationIQ"
                desc="System connectivity hub"
                bullets={["API management", "Data synchronization", "Event streaming"]}
                icon={Rocket}
                badge="Q2 2025"
                disabled={true}
              />
              <IQModuleTile
                href="/security"
                title="SecurityIQ"
                desc="Enterprise security center"
                bullets={["Access control", "Threat monitoring", "Compliance reporting"]}
                icon={Shield}
                badge="Q3 2025"
                disabled={true}
              />
            </div>
          </div>

          {/* Domain Solutions */}
          <div>
            <h3 className="text-xs font-medium text-foreground mb-2">Domain Solutions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <IQModuleTile
                href={`${accountSlug}/finance/capex`}
                title="FinanceIQ"
                desc="Financial intelligence"
                bullets={["CapEx management", "Budget optimization", "ROI analysis"]}
                icon={TrendingUp}
                badge="Active"
                disabled={false}
              />
              <IQModuleTile
                href="/field"
                title="FieldIQ"
                desc="Field operations"
                bullets={["Mobile workflows", "Offline support", "Real-time sync"]}
                icon={MapPin}
                badge="Q2 2025"
                disabled={true}
              />
              <IQModuleTile
                href="/customer"
                title="CustomerIQ"
                desc="Customer intelligence"
                bullets={["360° view", "Sentiment analysis", "Journey optimization"]}
                icon={Users}
                badge="Q3 2025"
                disabled={true}
              />
            </div>
=======
      <div className="container mx-auto px-4 py-1 space-y-3 max-w-7xl">

        {/* Hero Section - Center Aligned */}
        <div className="text-center py-4">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg">
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              SynteraIQ
            </h1>
          </div>
          <p className="text-sm font-medium text-foreground">Execute with Intelligence</p>
          <p className="text-xs text-muted-foreground mt-1">AI agents work with your permissions</p>
          <div className="mt-3">
            <Badge variant="outline" className="text-xs">
              Role: {userRole}
            </Badge>
>>>>>>> fc1c67e2e30a9cc93d7d228d1549ec5021f635a6
          </div>
        </div>

        {/* Core Modules */}
        <div>
          <h3 className="text-xs font-medium text-foreground mb-2">Core Modules</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <IQModuleTile
              href={`${accountSlug}/knowledge`}
              title="KnowledgeIQ"
              desc="Enterprise document intelligence"
              bullets={["Document management", "AI-powered search", "Smart Q&A"]}
              icon={BookOpenCheck}
              badge="Active"
              disabled={false}
            />
            <IQModuleTile
              href={`${accountSlug}/account/compliance`}
              title="ComplianceIQ"
              desc="Governance & compliance"
              bullets={["Policy management", "Audit trails", "Risk assessment"]}
              icon={ShieldCheck}
              badge="Active"
            />
            <IQModuleTile
              href="/workflow"
              title="WorkflowIQ"
              desc="Intelligent process automation"
              bullets={["Visual workflow designer", "AI optimization", "Real-time monitoring"]}
              icon={Workflow}
              badge="Coming Soon"
              disabled={true}
            />
            <IQModuleTile
              href="/insights"
              title="InsightsIQ"
              desc="Real-time business intelligence"
              bullets={["Predictive analytics", "Custom dashboards", "AI insights"]}
              icon={BarChart3}
              badge="Coming Soon"
              disabled={true}
            />

          </div>
        </div>

        {/* Platform Intelligence */}
        <div>
          <h3 className="text-xs font-medium text-foreground mb-2">Platform Intelligence</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <IQModuleTile
              href="/governance"
              title="GovernanceIQ"
              desc="Policy & compliance management"
              bullets={["Policy automation", "Audit trails", "Risk assessment"]}
              icon={ShieldCheck}
              badge="Q2 2025"
              disabled={true}
            />
            <IQModuleTile
              href="/integration"
              title="IntegrationIQ"
              desc="System connectivity hub"
              bullets={["API management", "Data synchronization", "Event streaming"]}
              icon={Rocket}
              badge="Q3 2025"
              disabled={true}
            />
            <IQModuleTile
              href="/security"
              title="SecurityIQ"
              desc="Enterprise security center"
              bullets={["Access control", "Threat monitoring", "Compliance reporting"]}
              icon={Shield}
              badge="Q4 2025"
              disabled={true}
            />
          </div>
        </div>

        {/* Domain Solutions */}
        <div>
          <h3 className="text-xs font-medium text-foreground mb-2">Domain Solutions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <IQModuleTile
              href={`${accountSlug}/finance/capex`}
              title="FinanceIQ"
              desc="Financial intelligence"
              bullets={["CapEx management", "Budget optimization", "ROI analysis"]}
              icon={TrendingUp}
              badge="Active"
              disabled={false}
            />
            <IQModuleTile
              href="/field"
              title="FieldIQ"
              desc="Field operations"
              bullets={["Mobile workflows", "Offline support", "Real-time sync"]}
              icon={MapPin}
              badge="Q2 2025"
              disabled={true}
            />
            <IQModuleTile
              href="/customer"
              title="CustomerIQ"
              desc="Customer intelligence"
              bullets={["360° view", "Sentiment analysis", "Journey optimization"]}
              icon={Users}
              badge="Q3 2025"
              disabled={true}
            />
          </div>
        </div>
      </div>
    </IQPanelView>
  );
}

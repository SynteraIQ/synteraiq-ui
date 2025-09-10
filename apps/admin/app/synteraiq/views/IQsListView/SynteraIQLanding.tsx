'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Card, Badge, Separator, HeaderV2, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import {
  BookOpenCheck,
  Workflow,
  ShieldCheck,
  Banknote,
  Activity,
  Search,
  Upload,
  Bot,
  PlayCircle,
  Shield,
  BarChart3,
  Brain,
  CheckCircle,
  Target,
  MapPin,
  Users,
  Rocket,
  TrendingUp,
} from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { WelcomeMessage } from '@/src/ui/WelcomeMessage/WelcomeMessage';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState';
import { useHasWorkspaces } from '@/src/features/workspace/hooks/useWorkspaces';
import { useEffect } from 'react';

export type UserRole = 'operator' | 'sme' | 'admin';

// Role-based content configuration
const ROLE_CONFIG: Record<UserRole, {
  title: string;
  subtitle: string;
  primaryAction: string;
  secondaryAction: string;
  quickActions: Array<{ key: string; label: string; icon: React.ComponentType<any>; href?: string }>;
}> = {
  operator: {
    title: 'Execute with Intelligence',
    subtitle: 'AI agents work with your permissions to automate tasks',
    primaryAction: 'Open KnowledgeIQ',
    secondaryAction: 'View Workflows',
    quickActions: [
      { key: 'search', label: 'Search Knowledge', icon: Search, href: '/knowledge' },
      { key: 'upload', label: 'Upload Documents', icon: Upload, href: '/knowledge/upload' },
      { key: 'workflow', label: 'Create Workflow', icon: PlayCircle, href: '/workflow/new' },
      { key: 'analytics', label: 'View Analytics', icon: BarChart3, href: '/analytics' },
    ],
  },
  sme: {
    title: 'Define & Automate Expertise',
    subtitle: 'Create intelligent workflows with governance and audit',
    primaryAction: 'Create Workflow',
    secondaryAction: 'Manage Knowledge',
    quickActions: [
      { key: 'workflow', label: 'New Workflow', icon: CheckCircle, href: '/workflow/new' },
      { key: 'knowledge', label: 'Upload SOPs', icon: Upload, href: '/knowledge/upload' },
      { key: 'test', label: 'Test Agents', icon: Bot, href: '/agents/test' },
      { key: 'analytics', label: 'View Performance', icon: Activity, href: '/analytics' },
    ],
  },
  admin: {
    title: 'Govern Enterprise Intelligence',
    subtitle: 'Manage policies, approvals, and system-wide intelligence',
    primaryAction: 'Review Policies',
    secondaryAction: 'System Analytics',
    quickActions: [
      { key: 'policies', label: 'Manage Policies', icon: Shield, href: '/policies' },
      { key: 'approvals', label: 'Approvals', icon: ShieldCheck, href: '/approvals' },
      { key: 'analytics', label: 'Analytics', icon: Activity, href: '/analytics' },
      { key: 'users', label: 'User Management', icon: Users, href: '/users' },
    ],
  },
};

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
                  {badge === 'Active' ? '✓ Active' : badge === 'Future' ? '🔮 Future' : `🔜 ${badge}`}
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
export function SynteraIQLanding({ userRole = 'operator', userName = 'User' }: { userRole?: UserRole; userName?: string }) {
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const { SidebarButton } = useIqPanel();
  const config = ROLE_CONFIG[userRole];
  const { hasWorkspaces, isLoading } = useHasWorkspaces();
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false);
  const [accountSlug, setAccountSlug] = useState<string>('');

  // Get account slug from localStorage
  useEffect(() => {
    const userInfo = localStorage.getItem('user_info');
    if (userInfo) {
      try {
        const parsed = JSON.parse(userInfo);
        setAccountSlug(parsed.account_slug || '');
      } catch (error) {
        console.error('Error parsing user info:', error);
      }
    }
  }, []);


  const quickActions = [
    // KnowledgeIQ quick actions
    {
      id: 'open-knowledge',
      label: '📚 Open KnowledgeIQ',
      href: '/docs',
      userPrompt: 'Open KnowledgeIQ',
      description: 'Access document management',
    },
    {
      id: 'upload-document',
      label: '⬆️ Upload Document',
      href: '/docs',
      userPrompt: 'Upload a new document',
      description: 'Add documents to KnowledgeIQ',
    },
    {
      id: 'knowledge-search',
      label: '🔍 Search Documents',
      href: '/docs',
      userPrompt: 'Search documents',
      description: 'Find information in KnowledgeIQ',
    },
    // CapEx quick actions
    {
      id: 'go-to-capex',
      label: '💰 Go to CapEx',
      href: '/finance/capex',
      userPrompt: 'Take me to the CapEx page',
      description: 'Navigate to Capital Expenditure management',
    },
    {
      id: 'view-proposals',
      label: '📋 View Proposals',
      href: '/finance/capex/proposals',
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
          {/* Welcome Message */}
          <WelcomeMessage className="mb-2" />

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

          {/* Featured Module - KnowledgeIQ */}
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-xl blur-sm"></div>
            <a href="/docs" className="relative block">
              <Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent hover:shadow-lg transition-all hover:border-primary/50 overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-bl-full"></div>
                <div className="relative p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-white/80 dark:bg-gray-900/80 rounded-lg shadow-sm">
                          <BookOpenCheck className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                            KnowledgeIQ
                            <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Active</Badge>
                          </h2>
                          <p className="text-xs text-muted-foreground">Enterprise Document Intelligence</p>
                        </div>
                      </div>
                      <p className="text-sm text-foreground/80 mb-3">
                        Upload, process, and query your documents with AI-powered insights
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        <div className="flex items-center gap-1.5">
                          <Upload className="w-3 h-3 text-primary/60" />
                          <span className="text-xs text-muted-foreground">Upload Docs</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Search className="w-3 h-3 text-primary/60" />
                          <span className="text-xs text-muted-foreground">Smart Search</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Bot className="w-3 h-3 text-primary/60" />
                          <span className="text-xs text-muted-foreground">AI Q&A</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Brain className="w-3 h-3 text-primary/60" />
                          <span className="text-xs text-muted-foreground">Auto Ingest</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Button size="sm" className="text-xs">
                        DocumentIQ →
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </a>
          </div>

          {/* Core Platform Modules */}
          <div>
            <h3 className="text-xs font-medium text-foreground mb-2">Core Platform Intelligence</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
              <IQModuleTile
                href="/workflow"
                title="WorkflowIQ"
                desc="Intelligent process automation"
                bullets={["Visual workflow designer", "AI-powered optimization", "Real-time monitoring"]}
                icon={Workflow}
                badge="Future"
                disabled={true}
              />
              <IQModuleTile
                href="/analytics"
                title="AnalyticsIQ"
                desc="Real-time business intelligence"
                bullets={["Predictive analytics", "Custom dashboards", "AI insights"]}
                icon={BarChart3}
                badge="Future"
                disabled={true}
              />
              <IQModuleTile
                href="/compliance"
                title="ComplianceIQ"
                desc="Governance & compliance"
                bullets={["Policy management", "Audit trails", "Risk assessment"]}
                icon={ShieldCheck}
                badge="Future"
                disabled={true}
              />
              <IQModuleTile
                href="/operations"
                title="OperationsIQ"
                desc="Operations excellence"
                bullets={["Performance metrics", "Resource optimization", "Predictive maintenance"]}
                icon={Activity}
                badge="Future"
                disabled={true}
              />
            </div>
          </div>

          {/* Domain Solutions */}
          <div>
            <h3 className="text-xs font-medium text-foreground mb-2">Industry Solutions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
              <IQModuleTile
                href="/finance/capex"
                title="FinanceIQ"
                desc="Financial intelligence"
                bullets={["CapEx management", "Budget optimization", "ROI analysis"]}
                icon={TrendingUp}
                badge={hasWorkspaces ? "Active" : "Enable"}
                disabled={!hasWorkspaces}
              />
              <IQModuleTile
                href="/field"
                title="FieldIQ"
                desc="Field operations"
                bullets={["Mobile workflows", "Offline support", "Real-time sync"]}
                icon={MapPin}
                badge="Future"
                disabled={true}
              />
              <IQModuleTile
                href="/innovation"
                title="InnovationIQ"
                desc="R&D intelligence"
                bullets={["Idea management", "Innovation metrics", "Collaboration tools"]}
                icon={Rocket}
                badge="Future"
                disabled={true}
              />
              <IQModuleTile
                href="/customer"
                title="CustomerIQ"
                desc="Customer intelligence"
                bullets={["360° view", "Sentiment analysis", "Journey optimization"]}
                icon={Users}
                badge="Future"
                disabled={true}
              />
            </div>
          </div>
        </div>
      )}
    </IQPanelView>
  );
}

'use client';

import { HeaderV2, IQPanel, IQPanelView, IQPanelViewType, Card, Badge } from '@synteraiq/design-system';
import { FolderKanban, FileText, CheckCircle, FileUp, ShieldCheck, TrendingUp } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

const CapExIQView = () => {
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  const capexModules = [
    {
      id: 'aop',
      title: 'AOP IQ',
      description: 'Annual operating plan alignment and budget optimization',
      icon: <FileUp className="h-5 w-5 text-primary" />,
      href: '/finance/capex/aop',
      stats: {
        // value: '-',
        // label: 'Coming Soon',
        status: 'active' as const
      }
    },
    {
      id: 'projects',
      title: 'Project IQ',
      description: 'Real-time project tracking and performance insights',
      icon: <FolderKanban className="h-5 w-5 text-primary" />,
      href: '/finance/capex/projects',
      stats: {
        // value: '-',
        // label: 'Coming Soon',
        status: 'active' as const
      }
    },
    {
      id: 'proposals',
      title: 'Proposal IQ',
      description: 'Intelligent proposal creation and workflow automation',
      icon: <FileText className="h-5 w-5 text-primary" />,
      href: '/finance/capex/proposals',
      stats: {
        // value: '-',
        // label: 'Coming Soon',
        status: 'active' as const
      }
    },
    {
      id: 'approvals',
      title: 'Approval IQ',
      description: 'Streamlined approval workflows with smart routing',
      icon: <CheckCircle className="h-5 w-5 text-primary" />,
      href: '/finance/capex/approvals',
      stats: {
        // value: '-',
        // label: 'Coming Soon',
        status: 'active' as const
      }
    },
    {
      id: 'rbac',
      title: 'RBAC IQ',
      description: 'Role-based access control and security management',
      icon: <ShieldCheck className="h-5 w-5 text-primary" />,
      href: '/finance/capex/rbac',
      stats: {
        // value: '-',
        // label: 'Coming Soon',
        status: 'active' as const
      }
    }
  ];

  const handleModuleClick = (href: string) => {
    router.push(href);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 dark:text-green-400';
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400';
      default:
        return 'text-primary';
    }
  };

  return (
    <IQPanelView
      inputPlaceholder="Ask about CapEx projects, proposals, or approvals..."
      quickActions={[
        { 
          id: 'view-projects', 
          label: '📁 View Projects', 
          href: '/finance/capex/projects'
        },
        {
          id: 'create-proposal',
          label: '➕ Create Proposal',
          href: '/finance/capex/proposals?view=create-proposal'
        },
        {
          id: 'upload-aop',
          label: '📤 Upload AOP',
          href: '/finance/capex/aop'
        },
        {
          id: 'capex-overview',
          label: '📊 CapEx Overview',
          userPrompt: 'Show me the current CapEx overview with budget utilization and project status'
        }
      ]}
    >
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
      />

      <div className="p-6">
        {/* Overview Stats - Coming Soon */}
        {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4 opacity-60">
            <p className="text-xs text-muted-foreground mb-1">Total Budget</p>
            <p className="text-lg font-medium text-muted-foreground">Coming Soon</p>
            <p className="text-xs text-muted-foreground mt-1">Real-time data</p>
          </Card>
          <Card className="p-4 opacity-60">
            <p className="text-xs text-muted-foreground mb-1">Allocated</p>
            <p className="text-lg font-medium text-muted-foreground">Coming Soon</p>
            <p className="text-xs text-muted-foreground mt-1">Live tracking</p>
          </Card>
          <Card className="p-4 opacity-60">
            <p className="text-xs text-muted-foreground mb-1">Spent YTD</p>
            <p className="text-lg font-medium text-muted-foreground">Coming Soon</p>
            <p className="text-xs text-muted-foreground mt-1">Auto-calculated</p>
          </Card>
          <Card className="p-4 opacity-60">
            <p className="text-xs text-muted-foreground mb-1">Available</p>
            <p className="text-lg font-medium text-muted-foreground">Coming Soon</p>
            <p className="text-xs text-muted-foreground mt-1">Dynamic updates</p>
          </Card>
        </div> */}

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {capexModules.map((module) => (
            <Card
              key={module.id}
              className="p-6 hover:shadow-lg transition-shadow cursor-pointer group"
              onClick={() => handleModuleClick(module.href)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                  {module.icon}
                </div>
                <div className="text-right">
                  <p className={`text-xl font-bold ${getStatusColor(module.stats.status)}`}>
                    {module.stats.value}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {module.stats.label}
                  </p>
                </div>
              </div>
              <h3 className="text-base font-semibold mb-2">{module.title}</h3>
              <p className="text-sm text-muted-foreground">
                {module.description}
              </p>
            </Card>
          ))}
        </div>

        {/* Insights Card - Coming Soon */}
        <Card className="mt-6 p-6 bg-gradient-to-r from-primary/5 to-primary/10 opacity-60">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold">CapEx Insights</h3>
            </div>
            <Badge variant="outline">Coming Soon</Badge>
          </div>
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-2">Real-time insights and analytics</p>
            <p className="text-sm text-muted-foreground">
              AI-powered metrics • Performance tracking • ROI analysis • Cost optimization
            </p>
          </div>
        </Card>
      </div>
    </IQPanelView>
  );
};

export default function CapExIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'capex-overview',
      mainComponent: <CapExIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
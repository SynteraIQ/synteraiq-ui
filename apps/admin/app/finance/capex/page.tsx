'use client';

import { HeaderV2, IQPanel, IQPanelView, IQPanelViewType, Card, MetricCard } from '@synteraiq/design-system';
import { FolderKanban, FileText, CheckCircle, FileUp, ShieldCheck, Wallet, FolderOpen, Clock, CheckSquare } from 'lucide-react';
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
      description: 'Align annual budgets with strategic goals through intelligent planning',
      icon: <FileUp className="h-5 w-5 text-primary" />,
      href: '/finance/capex/aop'
    },
    {
      id: 'projects',
      title: 'Project IQ',
      description: 'Track capital investments with real-time visibility and performance metrics',
      icon: <FolderKanban className="h-5 w-5 text-primary" />,
      href: '/finance/capex/projects'
    },
    {
      id: 'proposals',
      title: 'Proposal IQ',
      description: 'Accelerate proposal creation with automated workflows and smart templates',
      icon: <FileText className="h-5 w-5 text-primary" />,
      href: '/finance/capex/proposals'
    },
    {
      id: 'approvals',
      title: 'Approval IQ',
      description: 'Streamline decision-making with intelligent routing and automated escalations',
      icon: <CheckCircle className="h-5 w-5 text-primary" />,
      href: '/finance/capex/approvals'
    },
    {
      id: 'rbac',
      title: 'RBAC IQ',
      description: 'Control access precisely with role-based permissions and audit trails',
      icon: <ShieldCheck className="h-5 w-5 text-primary" />,
      href: '/finance/capex/rbac'
    }
  ];

  const handleModuleClick = (href: string) => {
    router.push(href);
  };

  return (
    <IQPanelView
      inputPlaceholder="Ask about CapEx projects, proposals, or approvals..."
      quickActions={[
        {
          id: 'create-proposal',
          label: '✨ Create New Proposal',
          href: '/finance/capex/proposals?view=create-proposal'
        },
        {
          id: 'view-dashboard',
          label: '📊 View Dashboard',
          href: '/finance/capex/projects'
        },
        {
          id: 'pending-approvals',
          label: '⏳ Show my pending approvals',
          userPrompt: 'Show my pending approvals'
        },
        {
          id: 'upload-aop',
          label: '📤 Upload AOP',
          href: '/finance/capex/aop'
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
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h1 className="text-xl font-semibold text-foreground">
            Transform capital planning with intelligent automation
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            Submit proposals, align with budgets, verify permissions, get approvals, and track everything in real-time dashboards.
          </p>
        </div>
        
        {/* Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <MetricCard
            title="Budget Allocated"
            value="-"
            icon={Wallet}
            subtitle="Coming Soon"
            color="default"
          />
          <MetricCard
            title="Active Projects"
            value="-"
            icon={FolderOpen}
            subtitle="Coming Soon"
            color="default"
          />
          <MetricCard
            title="Pending Approvals"
            value="-"
            icon={CheckSquare}
            subtitle="Coming Soon"
            color="default"
          />
          <MetricCard
            title="Avg Approval Time"
            value="-"
            icon={Clock}
            subtitle="Coming Soon"
            color="default"
          />
        </div>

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
              </div>
              <h3 className="text-base font-semibold mb-2">{module.title}</h3>
              <p className="text-sm text-muted-foreground">
                {module.description}
              </p>
            </Card>
          ))}
        </div>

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
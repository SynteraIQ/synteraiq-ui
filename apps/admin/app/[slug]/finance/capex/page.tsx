'use client';

import { IQPanel, IQPanelView, IQPanelViewType } from '@synteraiq/design-system';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { FolderKanban, FileText, CheckCircle, FileUp, Brain, TrendingUp } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

const CapExIQView = () => {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/account/workspaces/${workspaceSlug}` : `/${slug}`;
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  const capexModules = [
    // {
    //   id: 'budget-iq',
    //   title: 'Budget IQ',
    //   description: 'Real-time budget insights, allocation tracking, and spending analysis',
    //   icon: DollarSign,
    //   href: `/${slug}/finance/budget-iq`
    // },
    {
      id: 'aop',
      title: 'AOP Upload',
      description: 'Upload annual operating plans and align budgets with strategic goals',
      icon: FileUp,
      href: `${prefix}/finance/capex/aop`
    },
    {
      id: 'projects',
      title: 'Projects',
      description: 'Track capital investments with real-time visibility and performance metrics',
      icon: FolderKanban,
      href: `${prefix}/finance/capex/projects`
    },
    {
      id: 'proposals',
      title: 'Proposals',
      description: 'Accelerate proposal creation with automated workflows and smart templates',
      icon: FileText,
      href: `${prefix}/finance/capex/proposals`
    },
    {
      id: 'approvals',
      title: 'Approvals',
      description: 'Streamline decision-making with intelligent routing and automated escalations',
      icon: CheckCircle,
      href: `${prefix}/finance/capex/approvals`
    },
    // {
    //   id: 'upload-docs',
    //   title: 'Upload Docs (Ingest)',
    //   description: 'Upload and ingest documents to enhance CapEx knowledge base',
    //   icon: Brain,
    //   href: `/${slug}/knowledge/upload?context=capex`
    // },
    // {
    //   id: 'ask',
    //   title: 'Ask',
    //   description: 'Get instant answers about CapEx processes, policies, and best practices',
    //   icon: MessageCircle,
    //   href: `/${slug}/knowledge/ask?context=capex`
    // }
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
          label: 'Create New Proposal',
          description: 'Start a new capital expenditure proposal',
          href: `/${slug}/finance/capex/proposals?view=create-proposal`
        },
        {
          id: 'pending-approvals',
          label: 'Pending Approvals',
          description: 'Review proposals awaiting your approval',
          href: `/${slug}/finance/capex/approvals`
        },
        {
          id: 'upload-aop',
          label: 'Upload AOP',
          description: 'Upload annual operating plan',
          href: `/${slug}/finance/capex/aop`
        },
        {
          id: 'view-projects',
          label: 'View Projects',
          description: 'Track capital investment projects',
          href: `${prefix}/finance/capex/projects`
        }
      ]}
    >
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext={true}
      />

      <div className="px-4 py-4 space-y-6 max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center py-6">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="p-3 bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 rounded-xl">
              <TrendingUp className="h-8 w-8 text-emerald-600" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-500 bg-clip-text text-transparent">
              AI CapEx Assistant
            </h1>
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
            AI-powered capital expenditure management from planning to approval
          </p>
        </div>

        {/* CapEx Modules */}
        <div>
          <h2 className="text-lg font-semibold mb-4">CapEx Workflow</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {capexModules.map((module) => {
              const Icon = module.icon;
              return (
                <div
                  key={module.id}
                  className="group border border-l-4 border-l-emerald-500 rounded-lg p-5 transition-all cursor-pointer hover:shadow-lg hover:scale-[1.02] duration-200"
                  onClick={() => handleModuleClick(module.href)}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/50 transition-colors">
                      <Icon className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-foreground mb-1">{module.title}</h3>
                      <p className="text-sm text-muted-foreground">{module.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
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
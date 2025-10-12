'use client';

import { IQPanel, IQPanelView, IQPanelViewType } from '@synteraiq/design-system';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { FolderKanban, FileText, CheckCircle, FileUp, Brain } from 'lucide-react';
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
        // {
        //   id: 'budget-status',
        //   label: '💰 Check Budget Status',
        //   href: `/${slug}/finance/budget-iq`
        // },
        {
          id: 'create-proposal',
          label: '✨ Create New Proposal',
          href: `/${slug}/finance/capex/proposals?view=create-proposal`
        },
        {
          id: 'pending-approvals',
          label: '⏳ Show my pending approvals',
          href: `/${slug}/finance/capex/approvals`
        },
        {
          id: 'upload-aop',
          label: '📤 AOP Upload',
          href: `/${slug}/finance/capex/aop`
        }
      ]}
    >
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext={false}
      />

      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Hero Section - Compact */}
        <div className="text-center py-1">
          <div className="inline-flex items-center gap-1.5 mb-0.5">
            <div className="p-1 bg-gradient-to-br from-primary/20 to-primary/10 rounded-md">
              <Brain className="h-3.5 w-3.5 text-primary" />
            </div>
            <h1 className="text-base font-semibold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              CapExIQ
            </h1>
          </div>
          <p className="text-[10px] text-muted-foreground">
            AOP → Projects → Proposals → Approvals
          </p>
        </div>

        {/* Pipeline Modules */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {capexModules.map((module) => {
              const Icon = module.icon;
              return (
                <div
                  key={module.id}
                  className="border rounded-lg px-4 py-3 h-full transition-all cursor-pointer hover:shadow-sm hover:border-primary/40 hover:bg-primary/[0.02] border-border"
                  onClick={() => handleModuleClick(module.href)}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-primary" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-medium text-foreground truncate">{module.title}</h3>
                        <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate">{module.description}</p>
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
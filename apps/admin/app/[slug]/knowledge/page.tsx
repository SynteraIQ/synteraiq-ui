'use client';

import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { Brain, Upload, MessageCircle, Search, Library, BarChart3 } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanel, IQPanelView, IQPanelViewType } from '@synteraiq/design-system';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

const KnowledgeIQView = () => {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/account/workspaces/${workspaceSlug}` : `/${slug}`;
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  const knowledgeModules = [
    {
      id: 'upload',
      title: 'Upload',
      description: 'Upload and ingest documents to build your knowledge base',
      icon: Upload,
      href: `${prefix}/knowledge/upload`
    },
    {
      id: 'ask',
      title: 'Ask',
      description: 'Get instant answers from your knowledge base',
      icon: MessageCircle,
      href: `${prefix}/knowledge/ask`
    },
    {
      id: 'search',
      title: 'Search',
      description: 'Search across all documents and knowledge',
      icon: Search,
      href: `${prefix}/knowledge/search`
    },
    {
      id: 'library',
      title: 'Library',
      description: 'Browse and manage your document library',
      icon: Library,
      href: `${prefix}/knowledge/library`
    },
    {
      id: 'analytics',
      title: 'AI Insights',
      description: 'Knowledge analytics and usage insights',
      icon: BarChart3,
      href: `${prefix}/knowledge/analytics`
    }
  ];

  const handleModuleClick = (href: string) => {
    router.push(href);
  };

  return (
    <IQPanelView
      inputPlaceholder="Ask about knowledge management, documents, or search..."
      quickActions={[
        {
          id: 'upload-docs',
          label: 'Upload Documents',
          description: 'Build your knowledge base',
          href: `${prefix}/knowledge/upload`
        },
        {
          id: 'ask-knowledge',
          label: 'Ask Knowledge',
          description: 'Get instant answers',
          href: `${prefix}/knowledge/ask`
        },
        {
          id: 'search-docs',
          label: 'Search Documents',
          description: 'Find what you need',
          href: `${prefix}/knowledge/search`
        },
        {
          id: 'view-library',
          label: 'View Library',
          description: 'Manage your documents',
          href: `${prefix}/knowledge/library`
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
            <div className="p-3 bg-gradient-to-br from-blue-500/20 to-blue-500/10 rounded-xl">
              <Brain className="h-8 w-8 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
              AI Governed Knowledge
            </h1>
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
            AI-powered knowledge management, search, and insights
          </p>
        </div>

        {/* Knowledge Modules */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Knowledge Base</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {knowledgeModules.map((module) => {
              const Icon = module.icon;
              return (
                <div
                  key={module.id}
                  className="group border border-l-4 border-l-blue-500 rounded-lg p-5 transition-all cursor-pointer hover:shadow-lg hover:scale-[1.02] duration-200"
                  onClick={() => handleModuleClick(module.href)}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition-colors">
                      <Icon className="w-6 h-6 text-blue-600" />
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

export default function KnowledgePage() {
  const views: IQPanelViewType[] = [
    {
      id: 'knowledge-overview',
      mainComponent: <KnowledgeIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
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
          label: '📤 Upload Documents',
          href: `${prefix}/knowledge/upload`
        },
        {
          id: 'ask-knowledge',
          label: '💬 Ask Knowledge',
          href: `${prefix}/knowledge/ask`
        },
        {
          id: 'search-docs',
          label: '🔍 Search Documents',
          href: `${prefix}/knowledge/search`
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

      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Hero Section - Compact */}
        <div className="text-center py-1">
          <div className="inline-flex items-center gap-1.5 mb-0.5">
            <div className="p-1 bg-gradient-to-br from-blue-500/20 to-blue-500/10 rounded-md">
              <Brain className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <h1 className="text-base font-semibold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
              AI Governed Knowledge
            </h1>
          </div>
          <p className="text-[10px] text-muted-foreground">
            AI-powered knowledge management and insights
          </p>
        </div>

        {/* Knowledge Modules */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {knowledgeModules.map((module) => {
              const Icon = module.icon;
              return (
                <div
                  key={module.id}
                  className="border rounded-lg px-4 py-3 h-full transition-all cursor-pointer hover:shadow-sm hover:border-blue-500/40 hover:bg-blue-500/[0.02] border-border"
                  onClick={() => handleModuleClick(module.href)}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-blue-600" />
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
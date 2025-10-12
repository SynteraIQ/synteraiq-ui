'use client';

import { use } from 'react';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { Brain, MessageCircle, Shield, Lightbulb, BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanel, IQPanelView, IQPanelViewType } from '@synteraiq/design-system';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

interface KnowledgePageProps {
  params: Promise<{
    slug: string;
  }>;
}

const KnowledgeIQView = ({ slug }: { slug: string }) => {
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  const iqModules = [
    {
      id: 'upload',
      title: 'Upload (Ingest)',
      description: 'Upload and process documents for AI',
      icon: Brain,
      status: 'active',
      stats: { documents: '1.2K', accuracy: '94%' },
      route: `/${slug}/knowledge/upload`
    },
    {
      id: 'ask',
      title: 'Ask',
      description: 'Interactive Q&A and search with documents',
      icon: MessageCircle,
      status: 'active',
      stats: { questions: '2.3K', satisfaction: '92%' },
      route: `/${slug}/knowledge/ask`
    },
    {
      id: 'feedback',
      title: 'Feedback',
      description: 'Collect and analyze user feedback',
      icon: BookOpen,
      status: 'coming-soon',
      stats: { feedback: '—', rating: '—' },
      route: null
    },
    {
      id: 'assure',
      title: 'Assure',
      description: 'Quality assurance for AI responses',
      icon: Shield,
      status: 'coming-soon',
      stats: { accuracy: '—', rules: '—' },
      route: null
    },
    {
      id: 'recommend',
      title: 'Recommend',
      description: 'Personalized content recommendations',
      icon: Lightbulb,
      status: 'coming-soon',
      stats: { recommendations: '—', relevance: '—' },
      route: null
    }
  ];


  return (
    <IQPanelView
      inputPlaceholder="Ask about documents, knowledge base, or content..."
      quickActions={[
        {
          id: 'upload-doc',
          label: '📤 Upload Document',
          onClick: () => router.push(`/${slug}/knowledge/upload`)
        },
        {
          id: 'ask-question',
          label: '💬 Ask Question',
          onClick: () => router.push(`/${slug}/knowledge/ask`)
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
              KnowledgeIQ Pipeline
            </h1>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Upload → Ask → Feedback → Assure → Recommend
          </p>
        </div>


        {/* Pipeline Modules */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {iqModules.map((module) => {
              const Icon = module.icon;
              const isActive = module.status === 'active';
              const isComingSoon = module.status === 'coming-soon';

              return (
                <div
                  key={module.id}
                  className={`border rounded-lg px-4 py-3 h-full transition-all ${
                    isComingSoon
                      ? 'opacity-50 bg-muted/5 border-muted cursor-not-allowed'
                      : isActive
                      ? 'hover:shadow-sm hover:border-primary/40 hover:bg-primary/[0.02] border-border cursor-pointer'
                      : 'opacity-40 bg-muted/10 border-muted cursor-pointer'
                  }`}
                  onClick={() => module.route && router.push(module.route)}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-medium text-foreground truncate">{module.title}</h3>
                        {isActive && (
                          <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                        )}
                        {isComingSoon && (
                          <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">Coming Soon</span>
                        )}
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

export default function KnowledgePage({ params }: KnowledgePageProps) {
  const { slug } = use(params);

  const views: IQPanelViewType[] = [
    {
      id: 'knowledge-overview',
      mainComponent: <KnowledgeIQView slug={slug} />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
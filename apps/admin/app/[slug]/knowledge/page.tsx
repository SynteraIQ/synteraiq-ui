'use client';

import { use } from 'react';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { Brain } from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanel, IQPanelView, IQPanelViewType } from '@synteraiq/design-system';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

interface KnowledgePageProps {
  params: Promise<{
    slug: string;
  }>;
}

const KnowledgeIQView = ({ slug }: { slug: string }) => {
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();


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

      <div className="px-6 py-6 space-y-6 max-w-7xl mx-auto">
        {/* Analytics & Insights Section - Placeholder */}
        <div className="text-center py-12">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg">
              <Brain className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-2xl font-semibold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              KnowledgeIQ Analytics
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            AI-powered insights and analytics for knowledge management
          </p>
          
          <div className="max-w-md mx-auto p-6 border border-dashed border-border rounded-lg bg-muted/20">
            <p className="text-sm text-muted-foreground mb-2">
              📊 Analytics dashboard coming soon
            </p>
            <p className="text-xs text-muted-foreground">
              Use the left navigation to access Upload, Ask, Search, and Library
            </p>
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
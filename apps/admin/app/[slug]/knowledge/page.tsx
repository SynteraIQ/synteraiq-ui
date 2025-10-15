'use client';

import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { Brain } from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanel, IQPanelView, IQPanelViewType, getPlaybookColors } from '@synteraiq/design-system';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

const KnowledgeIQView = () => {
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const knowledgeColors = getPlaybookColors('knowledge');

  return (
    <IQPanelView
      inputPlaceholder="Ask about knowledge analytics, metrics, or insights..."
      quickActions={[]}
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
            <div className="p-2 rounded-lg" style={{ backgroundColor: `${knowledgeColors.hex}15` }}>
              <Brain className={`h-6 w-6 ${knowledgeColors.iconColor}`} />
            </div>
            <h1 className={`text-2xl font-semibold ${knowledgeColors.iconColor}`}>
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
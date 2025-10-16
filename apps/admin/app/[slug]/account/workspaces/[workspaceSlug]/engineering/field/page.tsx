'use client';

import { IQPanel, IQPanelView, IQPanelViewType, getPlaybookColors } from '@synteraiq/design-system';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { MapPin } from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

const WorkspaceFieldView = () => {
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const fieldColors = getPlaybookColors('field');

  return (
    <IQPanelView
      inputPlaceholder="Ask about field operations, MTTR, SLA, or guidance..."
      quickActions={[]}
    >
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext
      />

      <div className="px-6 py-6 space-y-6 max-w-7xl mx-auto">
        {/* Landing Section */}
        <div className="text-center py-12">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="p-2 rounded-lg" style={{ backgroundColor: `${fieldColors.hex}15` }}>
              <MapPin className={`h-6 w-6 ${fieldColors.iconColor}`} />
            </div>
            <h1 className={`text-2xl font-semibold ${fieldColors.iconColor}`}>
              AI Field Engineer
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            AI-powered guidance and analytics for field operations
          </p>
          
          <div className="max-w-md mx-auto p-6 border border-dashed border-border rounded-lg bg-muted/20">
            <p className="text-sm text-muted-foreground mb-2">
              🧭 Use the left navigation to access Library, Ask, and AI Insights
            </p>
            <p className="text-xs text-muted-foreground">
              Library for docs & templates • Ask for contextual Q&A • AI Insights for dashboards
            </p>
          </div>
        </div>
      </div>
    </IQPanelView>
  );
};

export default function WorkspaceFieldPage() {
  const views: IQPanelViewType[] = [
    { id: 'workspace-field-overview', mainComponent: <WorkspaceFieldView /> },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}

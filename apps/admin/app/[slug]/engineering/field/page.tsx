'use client';

import { IQPanel, IQPanelView, IQPanelViewType, getPlaybookColors } from '@synteraiq/design-system';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { MapPin } from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

const FieldIQView = () => {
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
        showWorkspaceContext={false}
      />

      <div className="px-6 py-6 space-y-6 max-w-7xl mx-auto">
        {/* Analytics & Insights Section - Placeholder */}
        <div className="text-center py-12">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="p-2 rounded-lg" style={{ backgroundColor: `${fieldColors.hex}15` }}>
              <MapPin className={`h-6 w-6 ${fieldColors.iconColor}`} />
            </div>
            <h1 className={`text-2xl font-semibold ${fieldColors.iconColor}`}>
              FieldIQ
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            AI-powered guidance and analytics for field operations
          </p>
          
          <div className="max-w-md mx-auto p-6 border border-dashed border-border rounded-lg bg-muted/20">
            <p className="text-sm text-muted-foreground mb-2">
              📊 Analytics dashboard coming soon
            </p>
            <p className="text-xs text-muted-foreground">
              Use the left navigation to access Ask and Upload
            </p>
          </div>
        </div>
      </div>
    </IQPanelView>
  );
};

export default function FieldIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'field-overview',
      mainComponent: <FieldIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}



'use client';

import { IQPanel, IQPanelView, IQPanelViewType, getPlaybookColors, Card } from '@synteraiq/design-system';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { Folder } from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

const FieldDocumentsView = () => {
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const colors = getPlaybookColors('field');

  return (
    <IQPanelView inputPlaceholder="Search field documents..." quickActions={[]}>
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext={false}
      />

      <div className="px-6 py-6 space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.hex}15` }}>
            <Folder className="h-5 w-5" style={{ color: colors.hex }} />
          </div>
          <h1 className="text-xl font-semibold" style={{ color: colors.hex }}>Field Documents</h1>
        </div>

        <Card className="p-6 text-sm text-muted-foreground">
          Field document library coming soon.
        </Card>
      </div>
    </IQPanelView>
  );
};

export default function FieldDocumentsPage() {
  const views: IQPanelViewType[] = [
    { id: 'field-documents', mainComponent: <FieldDocumentsView /> },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}



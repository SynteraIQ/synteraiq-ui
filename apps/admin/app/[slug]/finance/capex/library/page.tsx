'use client';

import { IQPanel, IQPanelView, IQPanelViewType, getPlaybookColors, Card, Button } from '@synteraiq/design-system';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { FolderPlus, Upload, MessageSquare, BarChart3 } from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { useRouter, useSearchParams } from 'next/navigation';

const CapexLibraryView = () => {
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const colors = getPlaybookColors('capex');
  const router = useRouter();
  const search = useSearchParams();
  const qs = search?.toString();

  return (
    <IQPanelView inputPlaceholder="Search library or ask..." quickActions={[]}>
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
            <FolderPlus className="h-5 w-5" style={{ color: colors.hex }} />
          </div>
          <h1 className="text-xl font-semibold" style={{ color: colors.hex }}>Library</h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Card className="p-4 hover:shadow cursor-pointer" onClick={() => router.push(`../ask${qs ? `?${qs}` : ''}`)}>
            <div className="flex items-start gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-muted/60">
                <MessageSquare className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-medium">Ask</div>
                <div className="text-xs text-muted-foreground">From documents or general context</div>
              </div>
            </div>
          </Card>

          <Card className="p-4 hover:shadow cursor-pointer" onClick={() => router.push(`../analytics${qs ? `?${qs}` : ''}`)}>
            <div className="flex items-start gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-muted/60">
                <BarChart3 className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-medium">AI Insights</div>
                <div className="text-xs text-muted-foreground">Dashboards and metrics</div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-muted/60">
                <Upload className="h-4 w-4" />
              </span>
              <div className="flex-1">
                <div className="text-sm font-medium">Upload</div>
                <div className="text-xs text-muted-foreground">Add CapEx templates and documents</div>
                <Button size="xs" variant="secondary" className="mt-3">Choose Files</Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="border border-dashed rounded-lg p-8 text-center text-sm text-muted-foreground">
          Library management coming soon.
        </div>
      </div>
    </IQPanelView>
  );
};

export default function CapexLibraryPage() {
  const views: IQPanelViewType[] = [
    { id: 'capex-library', mainComponent: <CapexLibraryView /> },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}



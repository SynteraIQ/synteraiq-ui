'use client';

import { Header, Button, IQPanelView, useIqPanel, When } from '@synteraiq/design-system';
import { FileSpreadsheet, ChartBar, Filter, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { AopUploadHistoryComponent } from '@/components/AopUploadHistoryComponent';
import { useAopIQ } from '../AopIQContext';
import { AopInsightsView } from './AopInsightsView';
import { AopDetailsView } from './AopDetailsView';

export function AopHistoryView() {
  const router = useRouter();
  const { uploadHistory, selectedUpload, handleUploadClick } = useAopIQ();
  const { isSidebarOpen, setIsSidebarOpen, setActiveSidebarTabById } = useIqPanel();

  const handleGoBack = () => {
    router.push('/finance/capex/aop');
  };

  const handleInsightsClick = () => {
    setIsSidebarOpen(true);
    setActiveSidebarTabById('insights');
  };

  const quickActions = [
    {
      id: 'new-upload',
      label: '📤 New Upload',
      userPrompt: 'Upload new AOP file',
      viewHref: 'aop-upload',
    },
    {
      id: 'export-history',
      label: '📊 Export History',
      userPrompt: 'Export upload history to Excel',
    },
    {
      id: 'compare-uploads',
      label: '🔄 Compare Uploads',
      userPrompt: 'Compare two AOP uploads',
    }
  ];

  const sidebarTabs = [
    { id: 'insights', label: 'Insights', component: <AopInsightsView /> },
    { id: 'details', label: 'Details', component: <AopDetailsView /> },
  ];

  return (
    <IQPanelView 
      quickActions={quickActions} 
      sidebarTabs={sidebarTabs} 
      inputPlaceholder="Search upload history, compare versions, or get insights..."
      isSidebarOpen={isSidebarOpen}
    >
      <Header
        backButton
        onBack={handleGoBack}
        title="Upload History"
        description="View and manage all your AOP file uploads"
        icon={<FileSpreadsheet className="h-5 w-5 text-blue-600" />}
        rightElements={
          <>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-1" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Search className="h-4 w-4 mr-1" />
                Search
              </Button>
              <When condition={!isSidebarOpen}>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleInsightsClick}
                  className="text-xs"
                >
                  <ChartBar className="h-4 w-4 mr-1" />
                  Insights
                </Button>
              </When>
            </div>
          </>
        }
      />

      {/* Main Upload History List - clicking items opens sidebar */}
      <div className="mt-6">
        <AopUploadHistoryComponent />
      </div>
    </IQPanelView>
  );
}
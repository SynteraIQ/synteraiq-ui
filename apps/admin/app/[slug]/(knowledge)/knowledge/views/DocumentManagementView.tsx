'use client';

import { useMemo } from 'react';
import { Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { Settings } from 'lucide-react';
import { FAQsManagementForm } from '@/src/features/platform/knowledge/ui/document-management/FAQsManagementForm';
import { TopicsManagementForm } from '@/src/features/platform/knowledge/ui/document-management/TopicsManagementForm';
import { useKnowledgeDocumentIQ } from '@/src/features/platform/knowledge/providers/KnowledgeDocumentIQContext';
import { DocumentDetails } from '@/src/features/platform/knowledge/ui/DocumentDetails/DocumentDetails';

export function DocumentManagementView() {
  const { SidebarButton } = useIqPanel();
  const { selectedDocument } = useKnowledgeDocumentIQ();
  const { goBackView } = useIqPanel();

  if (!selectedDocument) {
    return null;
  }

  const handleBack = () => {
    goBackView();
  };

  // Memoize sidebarTabs to prevent infinite re-renders
  // IQPanelView's useEffect depends on sidebarTabs, so creating new array on every render causes loops
  const sidebarTabs = useMemo(() => [
    {
      id: 'details',
      label: 'Details',
      component: <DocumentDetails />
    }
  ], []);

  return (
    <IQPanelView sidebarTabs={sidebarTabs} shouldShowSidebarHeader={false}>
      <Header
        backButton
        onBack={handleBack}
        title="Manage Document"
        description="Manage topics and FAQs for this document"
        icon={<Settings className="h-4 w-4 text-primary" />}
        rightElements={<SidebarButton />}
      />
      <div className="p-6 space-y-8">
        <TopicsManagementForm documentId={selectedDocument.id} />
        <FAQsManagementForm documentId={selectedDocument.id} />
      </div>
    </IQPanelView>
  );
}

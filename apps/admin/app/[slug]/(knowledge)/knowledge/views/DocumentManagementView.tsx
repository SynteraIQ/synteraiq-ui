'use client';

import { Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { Settings } from 'lucide-react';
import { FAQsManagementForm } from '../ask/components/FAQsManagementForm';
import { TopicsManagementForm } from '../ask/components/TopicsManagementForm';
import { useKnowledgeDocumentIQ } from '@/src/features/platform/knowledge/providers/KnowledgeDocumentIQContext';
import { DocumentDetails } from '@/src/features/platform/knowledge/ui/DocumentDetails/DocumentDetails';
import { DepartmentsSelector } from '@/src/features/platform/knowledge/ui/DepartmentsSelector/DepartmentsSelector';
import { useUpdateDocument } from '@/src/features/platform/knowledge/api/useUpdateDocument';


export function DocumentManagementView() {
  const { SidebarButton } = useIqPanel();
  const { selectedDocument } = useKnowledgeDocumentIQ();
  const { goBackView } = useIqPanel();
  const { mutate: updateDocument, isPending: isUpdating } = useUpdateDocument();

  if (!selectedDocument) {
    return null;
  }

  const handleBack = () => {
    goBackView();
  };

  const handleDepartmentUpdate = (departmentId: string | undefined) => {
    updateDocument({
      documentId: selectedDocument.id,
      updates: {
        department_id: departmentId || null
      }
    });
  };

  // Define sidebar tabs
  const sidebarTabs = [
    {
      id: 'details',
      label: 'Details',
      component: <DocumentDetails />
    }
  ];

  return (
    <IQPanelView sidebarTabs={sidebarTabs} shouldShowSidebarHeader={false}>
      <Header
        backButton
        onBack={handleBack}
        title="Manage Document"
        description="Manage department, topics and FAQs for this document"
        icon={<Settings className="h-4 w-4 text-primary" />}
        rightElements={<SidebarButton />}
      />
      <div className="p-6 space-y-8">
        <DepartmentsSelector
          selectedDepartmentId={selectedDocument.department_id || undefined}
          onUpdate={handleDepartmentUpdate}
          isUpdating={isUpdating}
        />
        <TopicsManagementForm documentId={selectedDocument.id} />
        <FAQsManagementForm documentId={selectedDocument.id} />
      </div>
    </IQPanelView>
  );
}

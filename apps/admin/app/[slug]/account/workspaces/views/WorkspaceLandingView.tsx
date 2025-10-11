'use client';

import { IQPanelView, Button } from '@synteraiq/design-system';
import { useRouter } from 'next/navigation';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';
import { Grid3x3 } from 'lucide-react';

type WorkspaceLandingViewProps = {
  accountSlug: string;
  workspaceSlug: string;
};

export default function WorkspaceLandingView({ accountSlug, workspaceSlug }: WorkspaceLandingViewProps) {
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const { workspaceSingularLower } = useWorkspaceTerminology();

  const managementActions = [
   
    {
      id: 'departments',
      label: 'Departments',
      description: 'Organize teams and access',
      icon: Grid3x3,
      href: `/${accountSlug}/account/workspaces/${workspaceSlug}/departments`
    }
  ];

  return (
      <IQPanelView
        quickActions={managementActions.map(action => ({
          id: action.id,
          label: action.label,
          onClick: () => router.push(action.href)
        }))}
        inputPlaceholder={`Ask about this ${workspaceSingularLower}, modules, users, or configuration...`}
      >
        <HeaderWithContext
          navigationStyle="breadcrumb"
          onBack={smartGoBack}
          breadcrumbs={breadcrumbs}
          onBreadcrumbNavigate={navigateToBreadcrumb}
          showWorkspaceContext={false}
          compact
        />
        
        <div className="px-4 py-3">
          {/* Empty state - use quick actions below or chat */}
          <div className="text-center py-12 text-sm text-muted-foreground">
            Use the quick actions below or ask questions using the chat to manage this {workspaceSingularLower}.
          </div>
        </div>
      </IQPanelView>
  );
}

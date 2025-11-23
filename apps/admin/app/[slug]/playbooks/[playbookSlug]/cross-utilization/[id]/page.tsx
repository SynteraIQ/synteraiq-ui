/**
 * Cross-Utilization Request Detail Page
 * 
 * Detailed view of a single cross-utilization request
 */

'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanelView } from '@synteraiq/design-system';
import { CrossUtilRequestDetail } from './CrossUtilRequestDetail';

interface CrossUtilizationDetailPageProps {
  params: Promise<{
    slug: string;
    id: string;
  }>;
}

export default function CrossUtilizationDetailPage({
  params,
  searchParams,
}: CrossUtilizationDetailPageProps & { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const { id } = use(params);
  const search = searchParams ? use(searchParams) : {};
  
  // Get stepAction and stepId from URL params (passed from workflow)
  const stepAction = (search.stepAction as 'allocate_budget_sources' | undefined);
  const workflowStepId = search.stepId as string | undefined;
  
  // TODO: Get current user ID from auth context
  const currentUserId = 'current-user-id'; // Placeholder

  return (
    <IQPanelWrapper>
      <IQPanelView
        inputPlaceholder="Ask about this cross-utilization request..."
      >
        <CrossUtilRequestDetail 
          requestId={id} 
          currentUserId={currentUserId}
          stepAction={stepAction}
          workflowStepId={workflowStepId}
        />
      </IQPanelView>
    </IQPanelWrapper>
  );
}


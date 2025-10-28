/**
 * Cross-Utilization Request Detail Page
 * 
 * Detailed view of a single cross-utilization request
 */

'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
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
}: CrossUtilizationDetailPageProps) {
  const { id } = use(params);
  
  // TODO: Get current user ID from auth context
  const currentUserId = 'current-user-id'; // Placeholder

  return (
    <IQPanelWrapper>
      <IQPanelView
        inputPlaceholder="Ask about this cross-utilization request..."
      >
        <CrossUtilRequestDetail requestId={id} currentUserId={currentUserId} />
      </IQPanelView>
    </IQPanelWrapper>
  );
}


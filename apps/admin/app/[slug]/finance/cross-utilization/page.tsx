/**
 * Cross-Utilization Requests List Page
 * 
 * Main page for viewing and managing cross-utilization requests
 */

import { IQPanelWrapper } from '@/src/ui/IQPanel/IQPanelWrapper';
import { IQPanelView } from '@/src/ui/IQPanel/IQPanelView';
import { CrossUtilRequestsIQView } from './views/CrossUtilRequestsIQView';

export default function CrossUtilizationPage() {
  return (
    <IQPanelWrapper>
      <IQPanelView>
        <CrossUtilRequestsIQView />
      </IQPanelView>
    </IQPanelWrapper>
  );
}


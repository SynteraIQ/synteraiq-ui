/**
 * Cross-Utilization Requests List Page
 * 
 * Main page for viewing and managing cross-utilization requests
 */

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanelView } from '@synteraiq/design-system';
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


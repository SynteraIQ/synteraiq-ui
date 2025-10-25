/**
 * Business Roles List Page
 * 
 * Manage business roles (HOD, CFO, SPG, etc.) at account level
 */

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanelView } from '@synteraiq/design-system';
import { BusinessRolesIQView } from './views/BusinessRolesIQView';

export default function BusinessRolesPage() {
  return (
    <IQPanelWrapper>
      <IQPanelView>
        <BusinessRolesIQView />
      </IQPanelView>
    </IQPanelWrapper>
  );
}


/**
 * Business Roles List Page
 * 
 * Manage business roles (HOD, CFO, SPG, etc.) at account level
 */

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { BusinessRolesIQView } from './views/BusinessRolesIQView';

export default function BusinessRolesPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'business-roles-list',
      mainComponent: <BusinessRolesIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}


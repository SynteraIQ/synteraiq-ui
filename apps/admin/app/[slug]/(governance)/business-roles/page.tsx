/**
 * Business Roles Page
 * 
 * Main page for managing business roles
 */

'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, type IQPanelViewType } from '@synteraiq/design-system';
import { BusinessRolesIQView } from './views/BusinessRolesIQView';

export default function BusinessRolesPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'list-business-roles',
      mainComponent: <BusinessRolesIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}


/**
 * Role Mappings List Page
 * 
 * View and manage all user assignments to business roles
 */

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { RoleMappingsIQView } from './views/RoleMappingsIQView';

export default function RoleMappingsPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'role-mappings-list',
      mainComponent: <RoleMappingsIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}


/**
 * Role Mappings/Assignments Page
 * 
 * Unified page for managing platform and business role assignments
 */

'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, type IQPanelViewType } from '@synteraiq/design-system';
import { RoleMappingsIQView } from './views/RoleMappingsIQView';

export default function RoleMappingsPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'list-role-mappings',
      mainComponent: <RoleMappingsIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}


'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system/components/iq-panel/IQPanel';
import { UsersListView } from './views/UsersListView';
import { RolesListView } from './views/RolesListView';
import { DepartmentsListView } from './views/DepartmentsListView';
import { CreateUserView } from './views/CreateUserView';
import { CreateRoleView } from './views/CreateRoleView';
import { CreateDepartmentView } from './views/CreateDepartmentView';
import { RBACProvider } from '@/src/providers/RBACContext';

export default function RBACPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'users',
      mainComponent: <UsersListView />,
    },
    {
      id: 'roles',
      mainComponent: <RolesListView />,
    },
    {
      id: 'departments',
      mainComponent: <DepartmentsListView />,
    },
    {
      id: 'create-user',
      mainComponent: <CreateUserView />,
    },
    {
      id: 'create-role',
      mainComponent: <CreateRoleView />,
    },
    {
      id: 'create-department',
      mainComponent: <CreateDepartmentView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <RBACProvider>
        <IQPanel views={views} />
      </RBACProvider>
    </IQPanelWrapper>
  );
}
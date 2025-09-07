'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, Badge, Card, Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { Search, Plus, MoreVertical, Mail, Shield, Building, Users } from 'lucide-react';
import { useRBAC } from '@/src/providers/RBACContext';
import { useFetchUsers } from '@/src/features/rbac/api/useFetchUsers';
import { UserDetailsSidebar } from '../sidebars/UserDetailsSidebar';
import { UserPermissionsSidebar } from '../sidebars/UserPermissionsSidebar';
import { UserActivitySidebar } from '../sidebars/UserActivitySidebar';

export function UsersListView() {
  const router = useRouter();
  const { users, setUsers, userSearchQuery, setUserSearchQuery, setSelectedUser } = useRBAC();
  const { updateActiveView, SidebarButton } = useIqPanel();
  const [filteredUsers, setFilteredUsers] = useState(users);
  
  const { data: fetchedUsers, isLoading } = useFetchUsers();

  useEffect(() => {
    if (fetchedUsers) {
      setUsers(fetchedUsers);
    }
  }, [fetchedUsers, setUsers]);

  useEffect(() => {
    const filtered = users.filter(user => {
      const searchLower = userSearchQuery.toLowerCase();
      return (
        user.email.toLowerCase().includes(searchLower) ||
        user.first_name.toLowerCase().includes(searchLower) ||
        user.last_name.toLowerCase().includes(searchLower) ||
        user.department_name?.toLowerCase().includes(searchLower)
      );
    });
    setFilteredUsers(filtered);
  }, [userSearchQuery, users]);

  const handleGoBack = () => {
    router.push('/[slug]/account');
  };

  const handleCreateUser = () => {
    updateActiveView('create-user');
  };

  const handleUserClick = (user: typeof users[0]) => {
    setSelectedUser(user);
    // Open sidebar to show user details
  };

  // Quick actions for Users management
  const quickActions = [
    {
      id: 'add-user',
      label: 'Add new user',
      userPrompt: 'Help me add a new user to the system',
    },
    {
      id: 'bulk-import',
      label: 'Import users from CSV',
      userPrompt: 'How can I bulk import users from a CSV file?',
    },
    {
      id: 'deactivate-users',
      label: 'Deactivate inactive users',
      userPrompt: 'Show me users who haven\'t logged in for 30 days',
    },
    {
      id: 'user-permissions',
      label: 'Review user permissions',
      userPrompt: 'Help me audit user permissions and roles',
    },
  ];

  // Sidebar tabs
  const sidebarTabs = [
    { id: 'details', label: 'Details', component: <UserDetailsSidebar /> },
    { id: 'permissions', label: 'Permissions', component: <UserPermissionsSidebar /> },
    { id: 'activity', label: 'Activity', component: <UserActivitySidebar /> },
  ];

  return (
    <IQPanelView 
      quickActions={quickActions} 
      sidebarTabs={sidebarTabs} 
      inputPlaceholder="Ask about users, roles, permissions, or get help with access control..."
    >
      <Header
        backButton
        onBack={handleGoBack}
        title="Users Management"
        description="Manage user accounts, roles, and permissions"
        icon={<Users className="h-4 w-4 text-blue-600" />}
        rightElements={
          <>
            <div className="flex-1 max-w-lg mr-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>
            </div>
            <Button onClick={handleCreateUser} size="sm" variant="outline">
              <Plus className="h-4 w-4 mr-1" />
              Add User
            </Button>
            <SidebarButton />
          </>
        }
      />

      {/* User List */}
      <div className="flex-1 overflow-auto px-6 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="text-sm text-muted-foreground">Loading users...</div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <div className="text-sm text-muted-foreground">
              {userSearchQuery ? 'No users found matching your search' : 'No users yet'}
            </div>
            {!userSearchQuery && (
              <Button onClick={handleCreateUser} variant="link" size="sm" className="mt-2">
                Add your first user
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredUsers.map((user) => (
              <Card
                key={user.id}
                className="p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => handleUserClick(user)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">
                          {user.first_name[0]}{user.last_name[0]}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium">
                            {user.first_name} {user.last_name}
                          </h3>
                          {user.is_active ? (
                            <Badge variant="secondary" className="h-5 text-xs">Active</Badge>
                          ) : (
                            <Badge variant="outline" className="h-5 text-xs">Inactive</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            {user.email}
                          </div>
                          {user.department_name && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Building className="h-3 w-3" />
                              {user.department_name}
                            </div>
                          )}
                          {user.roles.length > 0 && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Shield className="h-3 w-3" />
                              {user.roles.length} {user.roles.length === 1 ? 'role' : 'roles'}
                            </div>
                          )}
                        </div>
                        {user.last_login && (
                          <div className="text-xs text-muted-foreground mt-1">
                            Last login: {new Date(user.last_login).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </IQPanelView>
  );
}
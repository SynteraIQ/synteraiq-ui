'use client';

import {
  Button,
  Card,
  Badge,
  IQPanelView,
  HeaderV2,
  Input
} from '@synteraiq/design-system';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Mail,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  MoreHorizontal
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';
import { useState } from 'react';

interface UsersIQViewProps {
  userName: string;
  userRole: 'operator' | 'sme' | 'admin';
  accountSlug: string;
}

export const UsersIQView = ({ userName, userRole, accountSlug }: UsersIQViewProps) => {
  const router = useRouter();
  const slugContext = useSlug();
  const [searchTerm, setSearchTerm] = useState('');

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };

  const quickActions = [
    { 
      id: 'invite-user', 
      label: 'Invite User',
      onClick: () => router.push(buildPath('/account/rbac/users/invite'))
    },
    { 
      id: 'bulk-actions', 
      label: 'Bulk Actions',
      onClick: () => router.push(buildPath('/account/rbac/users/bulk'))
    },
    { 
      id: 'user-reports', 
      label: 'User Reports',
      onClick: () => router.push(buildPath('/account/rbac/users/reports'))
    },
    { 
      id: 'back-rbac', 
      label: 'Back to RBACIQ',
      onClick: () => router.push(buildPath('/account/rbac'))
    }
  ];

  // Mock users data - in real app, this would come from API
  const mockUsers = [
    {
      id: 'user-1',
      name: 'John Smith',
      email: 'john.smith@acme-corp.com',
      role: 'Account Admin',
      status: 'active',
      lastActive: '2 minutes ago',
      joinDate: '2024-01-15',
      avatar: 'JS',
      canManage: userRole === 'admin'
    },
    {
      id: 'user-2', 
      name: 'Sarah Johnson',
      email: 'sarah.j@acme-corp.com',
      role: 'Finance Manager',
      status: 'active',
      lastActive: '1 hour ago', 
      joinDate: '2024-02-01',
      avatar: 'SJ',
      canManage: userRole === 'admin'
    },
    {
      id: 'user-3',
      name: 'Mike Chen',
      email: 'mike.chen@acme-corp.com', 
      role: 'Finance Analyst',
      status: 'active',
      lastActive: '3 hours ago',
      joinDate: '2024-02-15',
      avatar: 'MC',
      canManage: userRole === 'admin'
    },
    {
      id: 'user-4',
      name: 'Lisa Rodriguez',
      email: 'lisa.r@acme-corp.com',
      role: 'Project Manager',
      status: 'inactive',
      lastActive: '2 days ago',
      joinDate: '2024-01-30',
      avatar: 'LR',
      canManage: userRole === 'admin'
    },
    {
      id: 'user-5',
      name: 'David Kim',
      email: 'david.k@acme-corp.com',
      role: 'Viewer',
      status: 'pending',
      lastActive: 'Never',
      joinDate: '2024-03-01',
      avatar: 'DK',
      canManage: userRole === 'admin'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Active</Badge>;
      case 'inactive': 
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Inactive</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Pending</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'active':
        return <CheckCircle className="h-3 w-3 text-green-600" />;
      case 'inactive':
        return <XCircle className="h-3 w-3 text-gray-500" />;
      case 'pending':
        return <Clock className="h-3 w-3 text-yellow-600" />;
      default:
        return null;
    }
  };

  const filteredUsers = mockUsers.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const userActions = [
    {
      id: 'invite',
      title: 'Invite Users',
      description: 'Send invitations with role assignments.',
      icon: <UserPlus className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/users/invite')),
      available: userRole === 'admin'
    },
    {
      id: 'bulk',
      title: 'Bulk Operations',
      description: 'Update multiple users at once.',
      icon: <Users className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/users/bulk')),
      available: userRole === 'admin'
    },
    {
      id: 'export',
      title: 'Export Users',
      description: 'Download user list and reports.',
      icon: <Filter className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/users/export')),
      available: true
    }
  ].filter(action => action.available);

  const handleUserAction = (userId: string, action: 'edit' | 'deactivate' | 'resend' | 'delete') => {
    const basePath = buildPath('/account/rbac/users');
    switch(action) {
      case 'edit':
        router.push(`${basePath}/edit/${userId}`);
        break;
      case 'deactivate':
        console.log(`Deactivate user ${userId}`);
        break;
      case 'resend':
        console.log(`Resend invite to ${userId}`);
        break;
      case 'delete':
        console.log(`Delete user ${userId}`);
        break;
    }
  };

  return (
    <IQPanelView
      inputPlaceholder="Ask about users, invitations, or user management..."
      quickActions={quickActions}
      showQuickActions={true}
    >
      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-2">
          <HeaderV2 
            title="UsersIQ"
            subtitle={`User management for ${accountSlug} • ${mockUsers.length} users total`}
            compact={true}
          />
        </div>

        {/* User Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          {userActions.map((action) => (
            <Card 
              key={action.id}
              className="p-3 transition-all duration-200 hover:shadow-md cursor-pointer hover:scale-[1.02] border-border"
              onClick={action.action}
            >
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                  {action.icon}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{action.title}</h3>
                  <p className="text-xs text-muted-foreground">{action.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-2 top-2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search users by name, email, or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 h-8 text-sm"
            />
          </div>
          <Button variant="outline" size="sm" className="h-8 px-3">
            <Filter className="h-3 w-3 mr-1" />
            Filter
          </Button>
        </div>

        {/* Users List */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground mb-2">
            Users ({filteredUsers.length})
          </h3>
          {filteredUsers.map((user) => (
            <Card key={user.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {/* Avatar */}
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                    {user.avatar}
                  </div>
                  
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-semibold text-foreground">{user.name}</h4>
                      {getStatusIcon(user.status)}
                      {getStatusBadge(user.status)}
                    </div>
                    
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-xs text-muted-foreground">
                        <Mail className="h-3 w-3 inline mr-1" />
                        {user.email}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        <Shield className="h-3 w-3 inline mr-1" />
                        {user.role}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-4 mt-0.5">
                      <span className="text-xs text-muted-foreground">
                        Last active: {user.lastActive}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Joined: {new Date(user.joinDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* User Actions */}
                {user.canManage && (
                  <div className="flex items-center space-x-1">
                    {user.status === 'pending' && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => handleUserAction(user.id, 'resend')}
                      >
                        <Mail className="w-3 h-3 mr-1" />
                        Resend
                      </Button>
                    )}
                    
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => handleUserAction(user.id, 'edit')}
                    >
                      <Shield className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="h-7 px-2 text-xs"
                    >
                      <MoreHorizontal className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Stats Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Active Users</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {mockUsers.filter(u => u.status === 'active').length}
            </div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Pending Invites</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {mockUsers.filter(u => u.status === 'pending').length}
            </div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Inactive Users</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {mockUsers.filter(u => u.status === 'inactive').length}
            </div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Total Users</div>
            <div className="text-xs text-muted-foreground mt-0.5">{mockUsers.length}</div>
          </Card>
        </div>

        {/* Access Notice */}
        {userRole !== 'admin' && (
          <Card className="p-3 bg-blue-50 border-blue-200 mt-4">
            <div className="flex items-start space-x-2">
              <Users className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-blue-800 font-medium">View Only Access</p>
                <p className="text-xs text-blue-700 mt-1">
                  You can view user information but cannot invite, edit, or manage users. 
                  Contact an admin for user management actions.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </IQPanelView>
  );
};
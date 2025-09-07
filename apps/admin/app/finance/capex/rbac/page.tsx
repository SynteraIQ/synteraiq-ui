'use client';

import React, { useState } from 'react';
import { RBACQueryChat } from './components/RBACQueryChat';
import { 
  Button, 
  ChatProvider,
  cn
} from '@synteraiq/design-system';
import { 
  Shield,
  MessageSquare,
  X,
  Users,
  Settings
} from 'lucide-react';

// Import our new RBAC components
// TODO: Update to use new RBAC components
// import { RoleManagement } from '@/src/features/rbac/ui/RoleManagement/RoleManagement';
// import { UserManagement } from '@/src/features/rbac/ui/UserManagement/UserManagement';
// import { PermissionMatrix } from '@/src/features/rbac/ui/PermissionMatrix/PermissionMatrix';
import { ProtectedRoute } from '@/src/features/rbac/components/ProtectedRoute';

function RBACPageContent() {
  const [activeTab, setActiveTab] = useState<'roles' | 'users' | 'permissions'>('roles');
  const [showChat, setShowChat] = useState(false);

  const tabs = [
    { id: 'roles' as const, label: 'Roles', icon: Shield },
    { id: 'users' as const, label: 'Users', icon: Users },
    { id: 'permissions' as const, label: 'Permissions', icon: Settings }
  ];

  return (
    <div className="flex h-[calc(100vh-var(--header-h,64px))] bg-background">
      {/* Main Management Interface */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg">
                <Shield className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">RBAC Management</h1>
                <p className="text-xs text-muted-foreground">
                  Manage roles, users and permissions across the organization
                </p>
              </div>
            </div>
            
            {/* Tab Navigation */}
            <div className="flex items-center gap-4">
              <div className="flex bg-muted rounded-lg p-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'flex items-center gap-2 px-4 py-1.5 text-sm font-medium rounded transition-all',
                        activeTab === tab.id 
                          ? 'bg-background text-foreground shadow-sm' 
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowChat(!showChat)}
                className="gap-2"
              >
                <MessageSquare className="h-4 w-4" />
                {showChat ? 'Hide' : 'Query'} Assistant
              </Button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex">
          <div className="flex-1 overflow-y-auto p-6">
            {/* Roles Tab */}
            {activeTab === 'roles' && (
              <div className="text-center py-8 text-muted-foreground">
                Role management coming soon
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="text-center py-8 text-muted-foreground">
                User management coming soon
              </div>
            )}

            {/* Permissions Tab */}
            {activeTab === 'permissions' && (
              <div className="text-center py-8 text-muted-foreground">
                Permission matrix coming soon
              </div>
            )}
          </div>

          {/* Chat Assistant - Only for Queries */}
          {showChat && (
            <div className="w-[400px] border-l bg-muted/10 flex flex-col">
              <div className="border-b p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    <h3 className="text-sm font-medium">Query Assistant</h3>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowChat(false)}
                    className="h-6 w-6 p-0"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              
              <div className="flex-1 overflow-hidden">
                <ChatProvider>
                  <RBACQueryChat
                    rbacData={{
                      roles: [], // Will be populated by the chat component
                      users: [],
                      permissions: []
                    }}
                  />
                </ChatProvider>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RBACPage() {
  return (
    <ProtectedRoute 
      requiredModule="user_management" 
      requiredAction="read"
      context={{}}
    >
      <RBACPageContent />
    </ProtectedRoute>
  );
}
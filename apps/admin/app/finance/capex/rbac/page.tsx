'use client';

import React, { useState } from 'react';
import { RBACQueryChat } from './components/RBACQueryChat';
import { 
  Button, 
  ChatProvider,
  Card,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@synteraiq/design-system';
import { 
  Shield,
  UserPlus,
  Edit,
  Trash2,
  Save,
  X,
  MessageSquare,
  Search
} from 'lucide-react';

// Mock backend data for RBAC
const mockRBACData = {
  roles: [
    {
      id: 'role-1',
      name: 'CFO',
      description: 'Chief Financial Officer',
      users: 1,
      permissions: {
        'proposal.create': true,
        'proposal.edit': true,
        'proposal.delete': true,
        'proposal.approve': true,
        'analytics.view': true,
        'analytics.export': true,
        'approvals.unlimited': true,
        'users.manage': true
      }
    },
    {
      id: 'role-2',
      name: 'Finance Manager',
      description: 'Department finance management',
      users: 3,
      permissions: {
        'proposal.create': true,
        'proposal.edit': true,
        'proposal.delete': false,
        'proposal.approve': true,
        'analytics.view': true,
        'analytics.export': true,
        'approvals.limit50L': true,
        'users.manage': false
      }
    },
    {
      id: 'role-3',
      name: 'Department Head',
      description: 'Department level management',
      users: 4,
      permissions: {
        'proposal.create': true,
        'proposal.edit': true,
        'proposal.delete': false,
        'proposal.approve': true,
        'analytics.view': true,
        'analytics.export': false,
        'approvals.limit25L': true,
        'users.manage': false
      }
    },
    {
      id: 'role-4',
      name: 'Project Manager',
      description: 'Project execution',
      users: 4,
      permissions: {
        'proposal.create': true,
        'proposal.edit': true,
        'proposal.delete': false,
        'proposal.approve': false,
        'analytics.view': true,
        'analytics.export': false,
        'approvals.none': true,
        'users.manage': false
      }
    }
  ],
  users: [
    { id: 1, name: 'Michael Chen', email: 'michael@company.com', role: 'CFO', department: 'Finance', status: 'active' },
    { id: 2, name: 'Priya Sharma', email: 'priya@company.com', role: 'Finance Manager', department: 'Finance', status: 'active' },
    { id: 3, name: 'David Brown', email: 'david@company.com', role: 'Finance Manager', department: 'IT', status: 'active' },
    { id: 4, name: 'Sarah Williams', email: 'sarah@company.com', role: 'Department Head', department: 'Facilities', status: 'active' },
    { id: 5, name: 'John Doe', email: 'john@company.com', role: 'Project Manager', department: 'IT', status: 'active' },
    { id: 6, name: 'Emily Davis', email: 'emily@company.com', role: 'Project Manager', department: 'Marketing', status: 'active' },
  ],
  permissions: [
    { category: 'Proposals', permissions: ['Create', 'Edit', 'Delete', 'Approve'] },
    { category: 'Analytics', permissions: ['View', 'Export'] },
    { category: 'Approvals', permissions: ['Unlimited', 'Up to ₹50L', 'Up to ₹25L', 'None'] },
    { category: 'Users', permissions: ['Manage'] }
  ]
};

export default function RBACIQPage() {
  const [activeTab, setActiveTab] = useState<'roles' | 'users' | 'permissions'>('roles');
  const [showChat, setShowChat] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // For adding new user
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: '',
    department: ''
  });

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
                <h2 className="text-lg font-semibold">RBAC Management</h2>
                <p className="text-xs text-muted-foreground">
                  Manage roles, users and permissions
                </p>
              </div>
            </div>
            
            {/* Tab Navigation */}
            <div className="flex items-center gap-4">
              <div className="flex bg-muted rounded-lg p-1">
                <button
                  onClick={() => setActiveTab('roles')}
                  className={`px-4 py-1.5 text-sm font-medium rounded transition-all ${
                    activeTab === 'roles' 
                      ? 'bg-background text-foreground shadow-sm' 
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Roles
                </button>
                <button
                  onClick={() => setActiveTab('users')}
                  className={`px-4 py-1.5 text-sm font-medium rounded transition-all ${
                    activeTab === 'users' 
                      ? 'bg-background text-foreground shadow-sm' 
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Users
                </button>
                <button
                  onClick={() => setActiveTab('permissions')}
                  className={`px-4 py-1.5 text-sm font-medium rounded transition-all ${
                    activeTab === 'permissions' 
                      ? 'bg-background text-foreground shadow-sm' 
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Permissions
                </button>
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
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold">Role Management</h3>
                  <Button size="sm" className="gap-2">
                    <UserPlus className="h-3.5 w-3.5" />
                    Add Role
                  </Button>
                </div>

                <div className="grid gap-4">
                  {mockRBACData.roles.map((role) => (
                    <Card key={role.id} className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-medium">{role.name}</h4>
                            <span className="text-xs px-2 py-0.5 bg-muted rounded-full">
                              {role.users} users
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{role.description}</p>
                          
                          {/* Key Permissions Preview */}
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(role.permissions)
                              .filter(([_, value]) => value === true)
                              .slice(0, 4)
                              .map(([key]) => (
                                <span key={key} className="text-xs px-2 py-1 bg-muted rounded">
                                  {key.replace('.', ' ').replace('_', ' ')}
                                </span>
                              ))}
                            {Object.entries(role.permissions).filter(([_, v]) => v === true).length > 4 && (
                              <span className="text-xs text-muted-foreground">
                                +{Object.entries(role.permissions).filter(([_, v]) => v === true).length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              // Edit role functionality
                            }}
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <h3 className="text-base font-semibold">User Management</h3>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search users..."
                        className="pl-9 w-64"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    className="gap-2"
                    onClick={() => setShowAddUser(true)}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Add User
                  </Button>
                </div>

                {/* Add User Form */}
                {showAddUser && (
                  <Card className="p-4 border-primary/20">
                    <div className="space-y-4">
                      <h4 className="font-medium">Add New User</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          placeholder="Full Name"
                          value={newUser.name}
                          onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                        />
                        <Input
                          placeholder="Email"
                          type="email"
                          value={newUser.email}
                          onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                        />
                        <Select value={newUser.role} onValueChange={(v) => setNewUser({...newUser, role: v})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Role" />
                          </SelectTrigger>
                          <SelectContent>
                            {mockRBACData.roles.map((role) => (
                              <SelectItem key={role.id} value={role.name}>
                                {role.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select value={newUser.department} onValueChange={(v) => setNewUser({...newUser, department: v})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Department" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Finance">Finance</SelectItem>
                            <SelectItem value="IT">IT</SelectItem>
                            <SelectItem value="Marketing">Marketing</SelectItem>
                            <SelectItem value="Facilities">Facilities</SelectItem>
                            <SelectItem value="HR">HR</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setShowAddUser(false);
                            setNewUser({ name: '', email: '', role: '', department: '' });
                          }}
                        >
                          Cancel
                        </Button>
                        <Button size="sm">
                          <Save className="h-3.5 w-3.5 mr-1" />
                          Save User
                        </Button>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Users Table */}
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-muted/50 border-b">
                      <tr>
                        <th className="text-left p-3 text-sm font-medium">User</th>
                        <th className="text-left p-3 text-sm font-medium">Email</th>
                        <th className="text-left p-3 text-sm font-medium">Role</th>
                        <th className="text-left p-3 text-sm font-medium">Department</th>
                        <th className="text-left p-3 text-sm font-medium">Status</th>
                        <th className="text-left p-3 text-sm font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {mockRBACData.users
                        .filter(user => 
                          user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchQuery.toLowerCase())
                        )
                        .map((user) => (
                        <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                                {user.name.split(' ').map(n => n[0]).join('')}
                              </div>
                              <span className="text-sm font-medium">{user.name}</span>
                            </div>
                          </td>
                          <td className="p-3 text-sm text-muted-foreground">{user.email}</td>
                          <td className="p-3">
                            <Select defaultValue={user.role}>
                              <SelectTrigger className="h-8 w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {mockRBACData.roles.map((role) => (
                                  <SelectItem key={role.id} value={role.name}>
                                    {role.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="p-3 text-sm">{user.department}</td>
                          <td className="p-3">
                            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded">
                              {user.status}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="sm">
                                <Edit className="h-3.5 w-3.5" />
                              </Button>
                              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Permissions Tab */}
            {activeTab === 'permissions' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold">Permission Matrix</h3>
                  <Button variant="outline" size="sm">
                    Save Changes
                  </Button>
                </div>

                <Card className="p-4">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className="text-left p-3 text-sm font-medium">Permission</th>
                          {mockRBACData.roles.map((role) => (
                            <th key={role.id} className="text-center p-3 text-sm font-medium min-w-[100px]">
                              {role.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        <tr>
                          <td colSpan={mockRBACData.roles.length + 1} className="p-2 bg-muted/50">
                            <span className="text-xs font-semibold uppercase text-muted-foreground">Proposals</span>
                          </td>
                        </tr>
                        {['Create', 'Edit', 'Delete', 'Approve'].map((perm) => (
                          <tr key={perm} className="hover:bg-muted/30">
                            <td className="p-3 text-sm">{perm}</td>
                            {mockRBACData.roles.map((role) => (
                              <td key={role.id} className="text-center p-3">
                                <input
                                  type="checkbox"
                                  checked={(role.permissions as any)[`proposal.${perm.toLowerCase()}`] || false}
                                  onChange={() => {}}
                                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                        
                        <tr>
                          <td colSpan={mockRBACData.roles.length + 1} className="p-2 bg-muted/50">
                            <span className="text-xs font-semibold uppercase text-muted-foreground">Analytics</span>
                          </td>
                        </tr>
                        {['View', 'Export'].map((perm) => (
                          <tr key={perm} className="hover:bg-muted/30">
                            <td className="p-3 text-sm">{perm}</td>
                            {mockRBACData.roles.map((role) => (
                              <td key={role.id} className="text-center p-3">
                                <input
                                  type="checkbox"
                                  checked={(role.permissions as any)[`analytics.${perm.toLowerCase()}`] || false}
                                  onChange={() => {}}
                                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                        
                        <tr>
                          <td colSpan={mockRBACData.roles.length + 1} className="p-2 bg-muted/50">
                            <span className="text-xs font-semibold uppercase text-muted-foreground">Approval Limits</span>
                          </td>
                        </tr>
                        <tr className="hover:bg-muted/30">
                          <td className="p-3 text-sm">Limit</td>
                          {mockRBACData.roles.map((role) => (
                            <td key={role.id} className="text-center p-3">
                              <Select defaultValue={
                                role.permissions['approvals.unlimited'] ? 'unlimited' :
                                role.permissions['approvals.limit50L'] ? '50L' :
                                role.permissions['approvals.limit25L'] ? '25L' : 'none'
                              }>
                                <SelectTrigger className="h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="unlimited">Unlimited</SelectItem>
                                  <SelectItem value="50L">₹50L</SelectItem>
                                  <SelectItem value="25L">₹25L</SelectItem>
                                  <SelectItem value="none">None</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                          ))}
                        </tr>
                        
                        <tr>
                          <td colSpan={mockRBACData.roles.length + 1} className="p-2 bg-muted/50">
                            <span className="text-xs font-semibold uppercase text-muted-foreground">User Management</span>
                          </td>
                        </tr>
                        <tr className="hover:bg-muted/30">
                          <td className="p-3 text-sm">Manage Users</td>
                          {mockRBACData.roles.map((role) => (
                            <td key={role.id} className="text-center p-3">
                              <input
                                type="checkbox"
                                checked={role.permissions['users.manage'] || false}
                                onChange={() => {}}
                                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                              />
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </Card>

                {/* Permission Legend */}
                <Card className="p-4 bg-muted/30">
                  <h4 className="text-sm font-medium mb-3">Permission Guidelines</h4>
                  <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
                    <div>
                      <span className="font-medium">Create:</span> Can create new proposals and projects
                    </div>
                    <div>
                      <span className="font-medium">Edit:</span> Can modify existing items
                    </div>
                    <div>
                      <span className="font-medium">Delete:</span> Can remove items from system
                    </div>
                    <div>
                      <span className="font-medium">Approve:</span> Can approve proposals within limit
                    </div>
                  </div>
                </Card>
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
                      roles: mockRBACData.roles,
                      users: mockRBACData.users,
                      permissions: mockRBACData.permissions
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
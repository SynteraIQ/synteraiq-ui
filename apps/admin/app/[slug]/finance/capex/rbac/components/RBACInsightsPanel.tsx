'use client';

import React from 'react';
import { Card } from '@synteraiq/design-system';
import { 
  Shield,
  Users,
  Lock,
  Unlock,
  UserCheck,
  AlertTriangle,
  Clock,
  TrendingUp,
  CheckCircle,
  XCircle,
  Activity,
  BarChart3,
  Key
} from 'lucide-react';

interface RBACInsightsPanelProps {
  rbacData: any;
  selectedItem?: any;
  activeTab: 'roles' | 'permissions';
  sessionId: string;
}

export function RBACInsightsPanel({ 
  rbacData, 
  selectedItem, 
  activeTab,
  sessionId 
}: RBACInsightsPanelProps) {

  const getRoleColor = () => {
    return 'bg-muted/30';
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'approval': return UserCheck;
      case 'permission': return Unlock;
      case 'delegation': return Users;
      case 'escalation': return AlertTriangle;
      default: return Activity;
    }
  };

  const getAccessSummary = () => {
    const totalPermissions = rbacData.roles.reduce((acc: number, role: any) => {
      let count = 0;
      if (role.permissions.proposalIQ.create) count++;
      if (role.permissions.proposalIQ.approve !== '0') count++;
      if (role.permissions.approvalsIQ.canDelegate) count++;
      if (role.permissions.analyticsIQ.sensitiveData) count++;
      return acc + count;
    }, 0);

    return {
      totalPermissions,
      criticalRoles: rbacData.roles.filter((r: any) => r.level <= 2).length,
      activeUsers: rbacData.users.filter((u: any) => u.status === 'active').length,
      highRiskAccess: rbacData.roles.filter((r: any) => r.permissions.approvalsIQ.approvalLimit > 50).length
    };
  };

  if (activeTab === 'roles') {
    return (
      <div className="h-full overflow-y-auto space-y-4 p-4">
        {/* Role Overview */}
        {selectedItem ? (
          <Card className="p-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              {selectedItem.name} Role Details
            </h3>
            <div className="space-y-3">
              <div className={`p-3 rounded-lg ${getRoleColor()}`}>
                <div className="text-sm font-medium mb-1">Hierarchy Level {selectedItem.level}</div>
                <div className="text-xs opacity-90">{selectedItem.description}</div>
              </div>
              
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase">Users ({selectedItem.users.length})</h4>
                <div className="space-y-1">
                  {selectedItem.users.slice(0, 5).map((user: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                      <span>{user}</span>
                    </div>
                  ))}
                  {selectedItem.users.length > 5 && (
                    <div className="text-xs text-muted-foreground pl-3.5">+{selectedItem.users.length - 5} more</div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase">Key Permissions</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 bg-muted/30 rounded">
                    <div className="text-xs text-muted-foreground">Approval Limit</div>
                    <div className="text-sm font-medium">
                      {selectedItem.permissions.approvalsIQ.approvalLimit === 999 ? 'Unlimited' : 
                       selectedItem.permissions.approvalsIQ.approvalLimit > 0 ? `₹${selectedItem.permissions.approvalsIQ.approvalLimit}L` : 'None'}
                    </div>
                  </div>
                  <div className="p-2 bg-muted/30 rounded">
                    <div className="text-xs text-muted-foreground">Data Access</div>
                    <div className="text-sm font-medium capitalize">{selectedItem.permissions.analyticsIQ.dataScope}</div>
                  </div>
                  <div className="p-2 bg-muted/30 rounded">
                    <div className="text-xs text-muted-foreground">Can Delegate</div>
                    <div className="text-sm font-medium">
                      {selectedItem.permissions.approvalsIQ.canDelegate ? 
                        <CheckCircle className="h-3 w-3 text-green-600" /> : 
                        <XCircle className="h-3 w-3 text-red-600" />}
                    </div>
                  </div>
                  <div className="p-2 bg-muted/30 rounded">
                    <div className="text-xs text-muted-foreground">Create Rights</div>
                    <div className="text-sm font-medium">
                      {selectedItem.permissions.proposalIQ.create ? 
                        <CheckCircle className="h-3 w-3 text-green-600" /> : 
                        <XCircle className="h-3 w-3 text-red-600" />}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="p-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Role Hierarchy Overview
            </h3>
            <div className="space-y-2">
              {rbacData.roles.map((role: any, idx: number) => (
                <div key={idx} className={`p-3 rounded-lg ${getRoleColor()}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">{role.name}</div>
                      <div className="text-xs opacity-90">{role.users.length} users</div>
                    </div>
                    <div className="text-xs font-medium">
                      Level {role.level}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Access Summary */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            Access Summary
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Total Users</span>
                <Users className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="text-lg font-bold mt-1">{rbacData.statistics.totalUsers}</div>
              <div className="text-xs text-green-600">{getAccessSummary().activeUsers} active</div>
            </div>
            <div className="p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Critical Roles</span>
                <Shield className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="text-lg font-bold mt-1">{getAccessSummary().criticalRoles}</div>
              <div className="text-xs text-muted-foreground">High privilege</div>
            </div>
            <div className="p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Delegations</span>
                <Users className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="text-lg font-bold mt-1">{rbacData.statistics.activeDelegations}</div>
              <div className="text-xs text-orange-600">Active now</div>
            </div>
            <div className="p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Compliance</span>
                <CheckCircle className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="text-lg font-bold mt-1">{rbacData.statistics.complianceScore}%</div>
              <div className="text-xs text-green-600">Good standing</div>
            </div>
          </div>
        </Card>

        {/* Recent Activities */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Recent Activities
          </h3>
          <div className="space-y-3">
            {rbacData.recentActivities.slice(0, 5).map((activity: any, idx: number) => {
              const Icon = getActivityIcon(activity.type);
              return (
                <div key={idx} className="flex items-start gap-3 p-2 hover:bg-muted/30 rounded transition-colors">
                  <Icon className={`h-4 w-4 mt-0.5 ${
                    activity.type === 'approval' ? 'text-green-600' :
                    activity.type === 'permission' ? 'text-blue-600' :
                    activity.type === 'delegation' ? 'text-orange-600' :
                    'text-red-600'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{activity.user}</span>
                      <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{activity.action}</p>
                    <p className="text-xs text-muted-foreground truncate">{activity.target}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    );
  } else {
    // Permissions Tab
    return (
      <div className="h-full overflow-y-auto space-y-4 p-4">
        {/* Permission Matrix */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Lock className="h-4 w-4 text-primary" />
            Permission Matrix
          </h3>
          <div className="space-y-3">
            <div className="text-xs text-muted-foreground uppercase font-semibold mb-2">Module Access</div>
            {['Proposal IQ', 'Approvals IQ', 'Analytics IQ', 'Projects IQ', 'AOP IQ'].map((module, idx) => (
              <div key={idx} className="border rounded-lg p-3 space-y-2">
                <div className="font-medium text-sm">{module}</div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    <span>Create</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                    <span>Edit</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-purple-500" />
                    <span>Approve</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Approval Chains */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Approval Chains
          </h3>
          <div className="space-y-3">
            {rbacData.approvalChains.map((chain: any, idx: number) => (
              <div key={idx} className="border rounded-lg p-3">
                <div className="font-medium text-sm mb-1">{chain.name}</div>
                <div className="text-xs text-muted-foreground mb-2">{chain.description}</div>
                <div className="space-y-1">
                  {chain.levels.map((level: any, levelIdx: number) => (
                    <div key={levelIdx} className="flex items-center justify-between text-xs p-1 bg-muted/30 rounded">
                      <span className="font-medium">{level.amount}</span>
                      <span className="text-muted-foreground">{level.approvers.join(' → ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Temporary Access */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Temporary Access & Delegations
          </h3>
          <div className="space-y-3">
            <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-orange-900 dark:text-orange-100">Active Delegations</span>
                <span className="text-xs text-orange-700 dark:text-orange-300">{rbacData.statistics.activeDelegations} active</span>
              </div>
              {rbacData.users
                .filter((u: any) => u.permissions?.delegatedTo)
                .map((user: any, idx: number) => (
                  <div key={idx} className="text-xs text-orange-700 dark:text-orange-300 mt-1">
                    {user.name} → {user.permissions.delegatedTo} (expires {user.permissions.delegationExpires})
                  </div>
                ))}
            </div>

            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-blue-900 dark:text-blue-100">Temporary Permissions</span>
                <span className="text-xs text-blue-700 dark:text-blue-300">{rbacData.statistics.temporaryAccess} active</span>
              </div>
              {rbacData.users
                .filter((u: any) => u.permissions?.temporary?.length > 0)
                .map((user: any, idx: number) => (
                  <div key={idx} className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                    {user.name}: {user.permissions.temporary[0].module} - {user.permissions.temporary[0].access}
                  </div>
                ))}
            </div>
          </div>
        </Card>

        {/* Security Metrics */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Key className="h-4 w-4 text-primary" />
            Security Metrics
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
              <span className="text-sm">Segregation of Duties</span>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
              <span className="text-sm">Access Reviews</span>
              <span className="text-xs text-green-600">100% complete</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
              <span className="text-sm">MFA Adoption</span>
              <span className="text-xs text-yellow-600">92%</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
              <span className="text-sm">Compliance Score</span>
              <span className="text-xs font-bold text-green-600">{rbacData.statistics.complianceScore}%</span>
            </div>
          </div>
        </Card>
      </div>
    );
  }
}
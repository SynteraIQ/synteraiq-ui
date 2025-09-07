'use client';

import {
  Button,
  Card,
  Badge,
  IQPanelView,
  HeaderV2
} from '@synteraiq/design-system';
import {
  Building2,
  Users,
  Plus,
  Settings,
  DollarSign,
  BarChart3,
  TreePine,
  Folder
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';

interface DepartmentsIQViewProps {
  userName: string;
  userRole: 'operator' | 'sme' | 'admin';
  accountSlug: string;
}

export const DepartmentsIQView = ({ userName, userRole, accountSlug }: DepartmentsIQViewProps) => {
  const router = useRouter();
  const slugContext = useSlug();

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };

  const quickActions = [
    { 
      id: 'create-department', 
      label: 'Create Department',
      onClick: () => router.push(buildPath('/account/rbac/departments/create'))
    },
    { 
      id: 'org-chart', 
      label: 'Org Chart',
      onClick: () => router.push(buildPath('/account/rbac/departments/chart'))
    },
    { 
      id: 'cost-centers', 
      label: 'Cost Centers',
      onClick: () => router.push(buildPath('/account/rbac/departments/costs'))
    },
    { 
      id: 'back-rbac', 
      label: 'Back to RBACIQ',
      onClick: () => router.push(buildPath('/account/rbac'))
    }
  ];

  // Mock departments data - hierarchical structure
  const mockDepartments = [
    {
      id: 'exec',
      name: 'Executive',
      description: 'C-level executives and leadership',
      parentId: null,
      level: 0,
      userCount: 3,
      costCenter: 'CC-001',
      budget: 2500000,
      manager: 'John Smith',
      children: ['finance', 'operations', 'technology']
    },
    {
      id: 'finance',
      name: 'Finance',
      description: 'Financial planning, accounting, and analysis',
      parentId: 'exec',
      level: 1,
      userCount: 12,
      costCenter: 'CC-100', 
      budget: 1200000,
      manager: 'Sarah Johnson',
      children: ['accounting', 'fp&a']
    },
    {
      id: 'accounting',
      name: 'Accounting',
      description: 'Accounts payable, receivable, and general ledger',
      parentId: 'finance',
      level: 2,
      userCount: 6,
      costCenter: 'CC-110',
      budget: 600000,
      manager: 'Mike Chen',
      children: []
    },
    {
      id: 'fp&a',
      name: 'FP&A',
      description: 'Financial planning and analysis',
      parentId: 'finance',
      level: 2,
      userCount: 4,
      costCenter: 'CC-120',
      budget: 450000,
      manager: 'Lisa Rodriguez',
      children: []
    },
    {
      id: 'operations',
      name: 'Operations',
      description: 'Day-to-day business operations',
      parentId: 'exec',
      level: 1,
      userCount: 18,
      costCenter: 'CC-200',
      budget: 800000,
      manager: 'David Kim',
      children: ['manufacturing', 'logistics']
    },
    {
      id: 'manufacturing',
      name: 'Manufacturing',
      description: 'Production and quality control',
      parentId: 'operations',
      level: 2,
      userCount: 12,
      costCenter: 'CC-210',
      budget: 500000,
      manager: 'Amy Zhang',
      children: []
    },
    {
      id: 'technology',
      name: 'Technology',
      description: 'IT infrastructure and software development',
      parentId: 'exec',
      level: 1,
      userCount: 15,
      costCenter: 'CC-300',
      budget: 900000,
      manager: 'Chris Taylor',
      children: ['engineering', 'it']
    }
  ];

  const departmentActions = [
    {
      id: 'create',
      title: 'Create Department',
      description: 'Add new department to organization.',
      icon: <Plus className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/departments/create')),
      available: userRole === 'admin'
    },
    {
      id: 'org-chart',
      title: 'Organization Chart',
      description: 'Visual hierarchy of departments.',
      icon: <TreePine className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/departments/chart')),
      available: true
    },
    {
      id: 'cost-centers',
      title: 'Cost Centers',
      description: 'Manage budgets and cost allocation.',
      icon: <DollarSign className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/departments/costs')),
      available: userRole === 'admin'
    },
    {
      id: 'analytics',
      title: 'Department Analytics',
      description: 'Usage and performance metrics.',
      icon: <BarChart3 className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/departments/analytics')),
      available: true
    }
  ].filter(action => action.available);

  const getDepartmentIcon = (level: number) => {
    switch(level) {
      case 0: return <Building2 className="h-4 w-4" />;
      case 1: return <Folder className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleDepartmentAction = (deptId: string, action: 'edit' | 'users' | 'budget' | 'delete') => {
    const basePath = buildPath('/account/rbac/departments');
    switch(action) {
      case 'edit':
        router.push(`${basePath}/edit/${deptId}`);
        break;
      case 'users':
        router.push(`${basePath}/${deptId}/users`);
        break;
      case 'budget':
        router.push(`${basePath}/${deptId}/budget`);
        break;
      case 'delete':
        console.log(`Delete department ${deptId}`);
        break;
    }
  };

  // Only admins can access DepartmentsIQ
  if (userRole !== 'admin') {
    return (
      <IQPanelView
        inputPlaceholder="Ask about departments and organization structure..."
        quickActions={quickActions}
        showQuickActions={true}
      >
        <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
          <div className="text-center mb-2">
            <HeaderV2 
              title="DepartmentsIQ"
              subtitle="Access Restricted"
              compact={true}
            />
          </div>
          
          <Card className="p-6 text-center">
            <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Admin Access Required</h3>
            <p className="text-sm text-muted-foreground mb-4">
              DepartmentsIQ requires administrator privileges to view and manage 
              organizational structure and cost centers.
            </p>
            <Button onClick={() => router.push(buildPath('/account/rbac'))}>
              Back to RBACIQ
            </Button>
          </Card>
        </div>
      </IQPanelView>
    );
  }

  return (
    <IQPanelView
      inputPlaceholder="Ask about departments, org structure, or cost centers..."
      quickActions={quickActions}
      showQuickActions={true}
    >
      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-2">
          <HeaderV2 
            title="DepartmentsIQ"
            subtitle={`Organization structure for ${accountSlug} • ${mockDepartments.length} departments`}
            compact={true}
          />
        </div>

        {/* Department Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {departmentActions.map((action) => (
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

        {/* Departments Hierarchy */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground mb-2">Department Hierarchy</h3>
          {mockDepartments.map((dept) => (
            <Card key={dept.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-md bg-primary/10 text-primary ml-${dept.level * 4}`}>
                    {getDepartmentIcon(dept.level)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-semibold text-foreground">{dept.name}</h4>
                      {dept.level === 0 && (
                        <Badge className="bg-purple-100 text-purple-800 border-purple-200 text-xs">
                          Executive
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{dept.description}</p>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-xs text-muted-foreground">
                        <Users className="h-3 w-3 inline mr-1" />
                        {dept.userCount} users
                      </span>
                      <span className="text-xs text-muted-foreground">
                        <DollarSign className="h-3 w-3 inline mr-1" />
                        {formatCurrency(dept.budget)} budget
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Manager: {dept.manager}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Department Actions */}
                <div className="flex items-center space-x-1">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => handleDepartmentAction(dept.id, 'users')}
                  >
                    <Users className="w-3 h-3 mr-1" />
                    Users
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => handleDepartmentAction(dept.id, 'budget')}
                  >
                    <DollarSign className="w-3 h-3 mr-1" />
                    Budget
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => handleDepartmentAction(dept.id, 'edit')}
                  >
                    <Settings className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Stats Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Departments</div>
            <div className="text-xs text-muted-foreground mt-0.5">{mockDepartments.length}</div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Total Users</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {mockDepartments.reduce((sum, dept) => sum + dept.userCount, 0)}
            </div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Total Budget</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {formatCurrency(mockDepartments.reduce((sum, dept) => sum + dept.budget, 0))}
            </div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Cost Centers</div>
            <div className="text-xs text-muted-foreground mt-0.5">{mockDepartments.length}</div>
          </Card>
        </div>
      </div>
    </IQPanelView>
  );
};
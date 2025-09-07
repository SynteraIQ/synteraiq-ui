'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, Card, Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { Search, Plus, Users, User, ChevronRight, Building } from 'lucide-react';
import { useRBAC } from '@/src/providers/RBACContext';
import { useFetchDepartments } from '@/src/features/rbac/api/useFetchDepartments';
import { DepartmentDetailsSidebar } from '../sidebars/DepartmentDetailsSidebar';
import { DepartmentUsersSidebar } from '../sidebars/DepartmentUsersSidebar';
import { DepartmentHierarchySidebar } from '../sidebars/DepartmentHierarchySidebar';

export function DepartmentsListView() {
  const router = useRouter();
  const { departments, setDepartments, departmentSearchQuery, setDepartmentSearchQuery, setSelectedDepartment } = useRBAC();
  const { updateActiveView, SidebarButton } = useIqPanel();
  const [filteredDepartments, setFilteredDepartments] = useState(departments);
  
  const { data: fetchedDepartments, isLoading } = useFetchDepartments();

  useEffect(() => {
    if (fetchedDepartments) {
      setDepartments(fetchedDepartments);
    }
  }, [fetchedDepartments, setDepartments]);

  useEffect(() => {
    const filtered = departments.filter(dept => {
      const searchLower = departmentSearchQuery.toLowerCase();
      return (
        dept.name.toLowerCase().includes(searchLower) ||
        dept.description.toLowerCase().includes(searchLower) ||
        dept.manager_name?.toLowerCase().includes(searchLower)
      );
    });
    setFilteredDepartments(filtered);
  }, [departmentSearchQuery, departments]);

  const handleGoBack = () => {
    router.push('/[slug]/account');
  };

  const handleCreateDepartment = () => {
    updateActiveView('create-department');
  };

  const handleDepartmentClick = (department: typeof departments[0]) => {
    setSelectedDepartment(department);
  };

  // Build department tree structure
  const buildDepartmentTree = () => {
    const rootDepartments = filteredDepartments.filter(d => !d.parent_id);
    const childrenMap = new Map<string, typeof departments>();
    
    filteredDepartments.forEach(dept => {
      if (dept.parent_id) {
        const siblings = childrenMap.get(dept.parent_id) || [];
        siblings.push(dept);
        childrenMap.set(dept.parent_id, siblings);
      }
    });

    return { rootDepartments, childrenMap };
  };

  const { rootDepartments, childrenMap } = buildDepartmentTree();

  const DepartmentCard = ({ department, level = 0 }: { department: typeof departments[0], level?: number }) => {
    const children = childrenMap.get(department.id) || [];
    const [isExpanded, setIsExpanded] = useState(true);

    return (
      <div className={level > 0 ? 'ml-8' : ''}>
        <Card
          className="p-4 hover:bg-muted/50 cursor-pointer transition-colors mb-2"
          onClick={() => handleDepartmentClick(department)}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                {children.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsExpanded(!isExpanded);
                    }}
                  >
                    <ChevronRight className={`h-3 w-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                  </Button>
                )}
                <Building className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-medium">{department.name}</h3>
              </div>
              <p className="text-xs text-muted-foreground mt-1 ml-7">
                {department.description}
              </p>
              <div className="flex items-center gap-4 mt-2 ml-7 text-xs text-muted-foreground">
                {department.manager_name && (
                  <div className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {department.manager_name}
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {department.user_count} {department.user_count === 1 ? 'member' : 'members'}
                </div>
              </div>
            </div>
          </div>
        </Card>
        {isExpanded && children.map(child => (
          <DepartmentCard key={child.id} department={child} level={level + 1} />
        ))}
      </div>
    );
  };

  // Quick actions for Departments management
  const quickActions = [
    {
      id: 'add-department',
      label: 'Create department',
      userPrompt: 'Help me create a new department in the organization',
    },
    {
      id: 'reorganize',
      label: 'Reorganize structure',
      userPrompt: 'How can I reorganize the department hierarchy?',
    },
    {
      id: 'assign-managers',
      label: 'Assign managers',
      userPrompt: 'Show departments without managers assigned',
    },
    {
      id: 'department-report',
      label: 'Department report',
      userPrompt: 'Generate a report of all departments and their members',
    },
  ];

  // Sidebar tabs
  const sidebarTabs = [
    { id: 'details', label: 'Details', component: <DepartmentDetailsSidebar /> },
    { id: 'users', label: 'Members', component: <DepartmentUsersSidebar /> },
    { id: 'hierarchy', label: 'Hierarchy', component: <DepartmentHierarchySidebar /> },
  ];

  return (
    <IQPanelView 
      quickActions={quickActions} 
      sidebarTabs={sidebarTabs} 
      inputPlaceholder="Ask about departments, organization structure, or team management..."
    >
      <Header
        backButton
        onBack={handleGoBack}
        title="Departments Management"
        description="Organize teams and department hierarchy"
        icon={<Building className="h-4 w-4 text-blue-600" />}
        rightElements={
          <>
            <div className="flex-1 max-w-lg mr-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search departments..."
                  value={departmentSearchQuery}
                  onChange={(e) => setDepartmentSearchQuery(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>
            </div>
            <Button onClick={handleCreateDepartment} size="sm" variant="outline">
              <Plus className="h-4 w-4 mr-1" />
              Add Department
            </Button>
            <SidebarButton />
          </>
        }
      />

      {/* Departments List */}
      <div className="flex-1 overflow-auto px-6 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="text-sm text-muted-foreground">Loading departments...</div>
          </div>
        ) : rootDepartments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <div className="text-sm text-muted-foreground">
              {departmentSearchQuery ? 'No departments found matching your search' : 'No departments yet'}
            </div>
            {!departmentSearchQuery && (
              <Button onClick={handleCreateDepartment} variant="link" size="sm" className="mt-2">
                Create your first department
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {rootDepartments.map(department => (
              <DepartmentCard key={department.id} department={department} />
            ))}
          </div>
        )}
      </div>
    </IQPanelView>
  );
}
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { useWorkspaces } from './useWorkspaces';
import { useFetchDepartments } from '@/src/features/platform/departments/api/useFetchDepartments';

interface Workspace {
  id: string;
  name: string;
  domain_id: string;
  domain_name: string;
  created_at: string;
  created_by?: string;
  description?: string;
  is_active: boolean;
}

interface Department {
  id: string;
  name: string;
  description?: string;
  is_active?: boolean;
}

interface WorkspaceContextData {
  currentWorkspace?: Workspace;
  currentDepartment?: Department;
  availableWorkspaces: Workspace[];
  availableDepartments: Department[];
  hasMultipleWorkspaces: boolean;
  hasMultipleDepartments: boolean;
  switchWorkspace: (workspaceId: string) => void;
  switchDepartment: (departmentId: string) => void;
}

export function useWorkspaceContext(): WorkspaceContextData {
  const { user } = useAuth();
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string>('');
  const [currentDepartmentId, setCurrentDepartmentId] = useState<string>('');

  // Fetch real data from APIs
  const { data: workspacesData, isLoading: isLoadingWorkspaces } = useWorkspaces({ is_active: true });
  const { data: departmentsData, isLoading: isLoadingDepartments } = useFetchDepartments();

  // Get user's accessible workspaces (based on permissions/roles)
  const availableWorkspaces = useMemo(() => {
    if (!workspacesData?.items) return [];
    // Filter only active workspaces that user has access to
    return workspacesData.items.filter(workspace => workspace.is_active);
  }, [workspacesData]);

  // Get user's accessible departments (based on permissions)
  const availableDepartments = useMemo(() => {
    if (!departmentsData?.items) return [];
    // Filter only active departments that user has access to
    return departmentsData.items.filter((dept: Department) => dept.is_active !== false);
  }, [departmentsData]);

  // Current workspace and department objects
  const currentWorkspace = useMemo(
    () => availableWorkspaces.find(w => w.id === currentWorkspaceId),
    [availableWorkspaces, currentWorkspaceId]
  );

  const currentDepartment = useMemo(
    () => availableDepartments.find((d: Department) => d.id === currentDepartmentId),
    [availableDepartments, currentDepartmentId]
  );

  // Initialize from user context or localStorage
  useEffect(() => {
    if (user) {
      // Try to get from localStorage since user doesn't have workspace/department fields
      const userWorkspace = localStorage.getItem('current_workspace_id');
      const userDepartment = localStorage.getItem('current_department_id');

      if (userWorkspace && availableWorkspaces.some(w => w.id === userWorkspace)) {
        setCurrentWorkspaceId(userWorkspace);
      } else if (availableWorkspaces.length > 0) {
        // Default to first available workspace
        setCurrentWorkspaceId(availableWorkspaces[0].id);
      }

      if (userDepartment) {
        setCurrentDepartmentId(userDepartment);
      }
    }
  }, [user, availableWorkspaces]);

  // Auto-select first department when workspace changes
  useEffect(() => {
    if (currentWorkspaceId && availableDepartments.length > 0) {
      const currentDeptInWorkspace = availableDepartments.find((d: Department) => d.id === currentDepartmentId);
      if (!currentDeptInWorkspace) {
        setCurrentDepartmentId(availableDepartments[0].id);
      }
    }
  }, [currentWorkspaceId, availableDepartments, currentDepartmentId]);

  const switchWorkspace = (workspaceId: string) => {
    setCurrentWorkspaceId(workspaceId);
    localStorage.setItem('current_workspace_id', workspaceId);

    // Clear department selection when switching workspaces
    setCurrentDepartmentId('');
    localStorage.removeItem('current_department_id');

    // TODO: Call API to update user's current workspace
    console.log('Switching to workspace:', workspaceId);
  };

  const switchDepartment = (departmentId: string) => {
    setCurrentDepartmentId(departmentId);
    localStorage.setItem('current_department_id', departmentId);

    // TODO: Call API to update user's current department
    console.log('Switching to department:', departmentId);
  };

  return {
    currentWorkspace,
    currentDepartment,
    availableWorkspaces,
    availableDepartments,
    hasMultipleWorkspaces: availableWorkspaces.length > 1,
    hasMultipleDepartments: availableDepartments.length > 1,
    switchWorkspace,
    switchDepartment,
  };
}
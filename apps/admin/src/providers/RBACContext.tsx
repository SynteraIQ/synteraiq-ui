'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

// Types
export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  department_id?: string;
  department_name?: string;
  roles: string[];
  is_active: boolean;
  created_at: string;
  last_login?: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  user_count: number;
  is_system: boolean;
  created_at: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  parent_id?: string;
  manager_id?: string;
  manager_name?: string;
  user_count: number;
  created_at: string;
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description: string;
}

interface RBACContextType {
  // Users
  users: User[];
  setUsers: (users: User[]) => void;
  selectedUser: User | null;
  setSelectedUser: (user: User | null) => void;
  userSearchQuery: string;
  setUserSearchQuery: (query: string) => void;
  
  // Roles
  roles: Role[];
  setRoles: (roles: Role[]) => void;
  selectedRole: Role | null;
  setSelectedRole: (role: Role | null) => void;
  roleSearchQuery: string;
  setRoleSearchQuery: (query: string) => void;
  
  // Departments
  departments: Department[];
  setDepartments: (departments: Department[]) => void;
  selectedDepartment: Department | null;
  setSelectedDepartment: (department: Department | null) => void;
  departmentSearchQuery: string;
  setDepartmentSearchQuery: (query: string) => void;
  
  // Permissions
  permissions: Permission[];
  setPermissions: (permissions: Permission[]) => void;
  
  // Common
  currentView: string;
  setCurrentView: (view: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const RBACContext = createContext<RBACContextType | undefined>(undefined);

export function useRBAC() {
  const context = useContext(RBACContext);
  if (!context) {
    throw new Error('useRBAC must be used within a RBACProvider');
  }
  return context;
}

interface RBACProviderProps {
  children: ReactNode;
}

export function RBACProvider({ children }: RBACProviderProps) {
  // Users state
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  
  // Roles state
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [roleSearchQuery, setRoleSearchQuery] = useState('');
  
  // Departments state
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [departmentSearchQuery, setDepartmentSearchQuery] = useState('');
  
  // Permissions state
  const [permissions, setPermissions] = useState<Permission[]>([]);
  
  // Common state
  const [currentView, setCurrentView] = useState('users');
  const [isLoading, setIsLoading] = useState(false);

  const value = {
    // Users
    users,
    setUsers,
    selectedUser,
    setSelectedUser,
    userSearchQuery,
    setUserSearchQuery,
    
    // Roles
    roles,
    setRoles,
    selectedRole,
    setSelectedRole,
    roleSearchQuery,
    setRoleSearchQuery,
    
    // Departments
    departments,
    setDepartments,
    selectedDepartment,
    setSelectedDepartment,
    departmentSearchQuery,
    setDepartmentSearchQuery,
    
    // Permissions
    permissions,
    setPermissions,
    
    // Common
    currentView,
    setCurrentView,
    isLoading,
    setIsLoading,
  };

  return <RBACContext.Provider value={value}>{children}</RBACContext.Provider>;
}
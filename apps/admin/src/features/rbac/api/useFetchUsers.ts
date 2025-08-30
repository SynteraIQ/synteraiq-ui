import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { useAuth } from '@/src/providers/AuthContext';
import { User } from '../model/types';

// Mock users data matching organizational structure
const mockUsers: User[] = [
  {
    id: 'user-ceo-001',
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@company.com',
    employee_id: 'EMP001',
    department: 'Executive',
    role_id: 'role-ceo',
    role_name: 'CEO',
    status: 'active',
    designation: 'Chief Executive Officer',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-15T10:30:00Z',
    last_login: '2024-01-15T09:15:00Z'
  },
  {
    id: 'user-dy-ceo-001',
    name: 'Priya Sharma',
    email: 'priya.sharma@company.com',
    employee_id: 'EMP002',
    department: 'Executive',
    role_id: 'role-dy-ceo',
    role_name: 'Deputy CEO',
    status: 'active',
    designation: 'Deputy Chief Executive Officer',
    manager_id: 'user-ceo-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-14T16:45:00Z',
    last_login: '2024-01-14T14:30:00Z'
  },
  {
    id: 'user-gm-fin-001',
    name: 'Amit Patel',
    email: 'amit.patel@company.com',
    employee_id: 'EMP010',
    department: 'Finance',
    role_id: 'role-gm-vp-evp',
    role_name: 'GM/VP/EVP',
    status: 'active',
    designation: 'General Manager - Finance',
    manager_id: 'user-dy-ceo-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-13T11:20:00Z',
    last_login: '2024-01-13T08:45:00Z'
  },
  {
    id: 'user-gm-it-001',
    name: 'Sneha Singh',
    email: 'sneha.singh@company.com',
    employee_id: 'EMP011',
    department: 'IT',
    role_id: 'role-gm-vp-evp',
    role_name: 'GM/VP/EVP',
    status: 'active',
    designation: 'General Manager - IT',
    manager_id: 'user-dy-ceo-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-12T15:10:00Z',
    last_login: '2024-01-12T13:22:00Z'
  },
  {
    id: 'user-spg-001',
    name: 'Vikram Joshi',
    email: 'vikram.joshi@company.com',
    employee_id: 'EMP020',
    department: 'SPG',
    role_id: 'role-spg-admin',
    role_name: 'SPG Team/Assistant Admin',
    status: 'active',
    designation: 'SPG Executive',
    manager_id: 'user-gm-fin-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-15T12:00:00Z',
    last_login: '2024-01-15T11:30:00Z'
  },
  {
    id: 'user-spg-002',
    name: 'Kavya Reddy',
    email: 'kavya.reddy@company.com',
    employee_id: 'EMP021',
    department: 'SPG',
    role_id: 'role-spg-admin',
    role_name: 'SPG Team/Assistant Admin',
    status: 'active',
    designation: 'Assistant SPG Manager',
    manager_id: 'user-spg-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-14T17:30:00Z',
    last_login: '2024-01-14T16:45:00Z'
  },
  {
    id: 'user-init-fin-001',
    name: 'Arjun Mehta',
    email: 'arjun.mehta@company.com',
    employee_id: 'EMP030',
    department: 'Finance',
    role_id: 'role-initiator',
    role_name: 'Initiator (Department)',
    status: 'active',
    designation: 'Finance Executive',
    manager_id: 'user-gm-fin-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-13T14:15:00Z',
    last_login: '2024-01-13T10:20:00Z'
  },
  {
    id: 'user-init-it-001',
    name: 'Deepika Gupta',
    email: 'deepika.gupta@company.com',
    employee_id: 'EMP031',
    department: 'IT',
    role_id: 'role-initiator',
    role_name: 'Initiator (Department)',
    status: 'active',
    designation: 'IT Project Manager',
    manager_id: 'user-gm-it-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-12T09:45:00Z',
    last_login: '2024-01-12T08:30:00Z'
  },
  {
    id: 'user-sysadmin-001',
    name: 'Rohit Agarwal',
    email: 'rohit.agarwal@company.com',
    employee_id: 'EMP040',
    department: 'IT',
    role_id: 'role-system-admin',
    role_name: 'System Admin (IT)',
    status: 'active',
    designation: 'System Administrator',
    manager_id: 'user-gm-it-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-15T08:00:00Z',
    last_login: '2024-01-15T07:45:00Z'
  },
  {
    id: 'user-init-hr-001',
    name: 'Neha Kapoor',
    email: 'neha.kapoor@company.com',
    employee_id: 'EMP032',
    department: 'HR',
    role_id: 'role-initiator',
    role_name: 'Initiator (Department)',
    status: 'pending',
    designation: 'HR Manager',
    manager_id: 'user-gm-fin-001',
    created_at: '2024-01-14T00:00:00Z',
    updated_at: '2024-01-14T00:00:00Z'
  }
];

export interface FetchUsersParams {
  department?: string;
  role_id?: string;
  status?: User['status'];
  search?: string;
  page?: number;
  limit?: number;
  include_inactive?: boolean;
}

export interface FetchUsersResponse {
  users: User[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
}

export const useFetchUsers = (params?: FetchUsersParams) => {
  const { user: currentUser } = useAuth();
  
  return useQuery<FetchUsersResponse>({
    queryKey: ['rbac', 'users', params, currentUser?.user_id],
    queryFn: async () => {
      if (env.MOCK_API_RESPONSE) {
        let filteredUsers = mockUsers;
        
        // Apply filters
        if (params?.department) {
          filteredUsers = filteredUsers.filter(user => 
            user.department.toLowerCase() === params.department?.toLowerCase()
          );
        }
        
        if (params?.role_id) {
          filteredUsers = filteredUsers.filter(user => user.role_id === params.role_id);
        }
        
        if (params?.status) {
          filteredUsers = filteredUsers.filter(user => user.status === params.status);
        }
        
        if (params?.search) {
          const searchLower = params.search.toLowerCase();
          filteredUsers = filteredUsers.filter(user => 
            user.name.toLowerCase().includes(searchLower) ||
            user.email.toLowerCase().includes(searchLower) ||
            user.employee_id?.toLowerCase().includes(searchLower)
          );
        }
        
        if (!params?.include_inactive) {
          filteredUsers = filteredUsers.filter(user => user.status !== 'inactive');
        }
        
        // Pagination
        const page = params?.page || 1;
        const limit = params?.limit || 20;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
        
        return {
          users: paginatedUsers,
          total_count: filteredUsers.length,
          page,
          limit,
          total_pages: Math.ceil(filteredUsers.length / limit)
        };
      }

      try {
        const searchParams = new URLSearchParams();
        if (params?.department) searchParams.set('department', params.department);
        if (params?.role_id) searchParams.set('role_id', params.role_id);
        if (params?.status) searchParams.set('status', params.status);
        if (params?.search) searchParams.set('search', params.search);
        if (params?.page) searchParams.set('page', String(params.page));
        if (params?.limit) searchParams.set('limit', String(params.limit));
        if (params?.include_inactive) searchParams.set('include_inactive', 'true');
        
        // Add current user context for security
        if (currentUser?.workspace_id) {
          searchParams.set('workspace_id', currentUser.workspace_id);
        }

        const url = `/rbac/users${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
        const response = await fetchClient(url);

        if (!response.ok) {
          console.warn('Users API failed, falling back to mock data');
          // Fallback to mock data
          return {
            users: mockUsers,
            total_count: mockUsers.length,
            page: 1,
            limit: 20,
            total_pages: Math.ceil(mockUsers.length / 20)
          };
        }

        const data = await response.json();
        
        // Transform backend user data if needed
        if (data.users) {
          data.users = data.users.map(transformBackendUser);
        }
        
        return data;
      } catch (error) {
        console.warn('Users API error:', error, 'Falling back to mock data');
        // Fallback to mock data on error
        return {
          users: mockUsers,
          total_count: mockUsers.length,
          page: 1,
          limit: 20,
          total_pages: Math.ceil(mockUsers.length / 20)
        };
      }
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!currentUser // Only fetch when user is authenticated
  });
};

// Helper function to transform backend user data to frontend format
const transformBackendUser = (backendUser: any): User => {
  return {
    id: backendUser.id || backendUser.user_id,
    name: `${backendUser.first_name || 'User'} ${backendUser.last_name || ''}`.trim(),
    email: backendUser.email,
    employee_id: backendUser.employee_id || generateEmployeeId(backendUser.id),
    department: extractDepartmentFromUser(backendUser),
    role_id: mapBackendRoleToRoleId(backendUser.roles?.[0] || 'user'),
    role_name: mapBackendRoleToRoleName(backendUser.roles?.[0] || 'user'),
    status: backendUser.is_active !== false ? 'active' : 'inactive',
    designation: backendUser.designation || mapRoleToDesignation(backendUser.roles?.[0]),
    manager_id: backendUser.manager_id,
    created_at: backendUser.created_at || new Date().toISOString(),
    updated_at: backendUser.updated_at || new Date().toISOString(),
    last_login: backendUser.last_login
  };
};

// Helper functions for transforming backend data
const mapBackendRoleToRoleId = (backendRole: string): string => {
  const roleMap: Record<string, string> = {
    'ceo': 'role-ceo',
    'deputy_ceo': 'role-dy-ceo',
    'gm': 'role-gm-vp-evp',
    'vp': 'role-gm-vp-evp',
    'evp': 'role-gm-vp-evp',
    'spg_admin': 'role-spg-admin',
    'admin': 'role-spg-admin',
    'initiator': 'role-initiator',
    'user': 'role-initiator',
    'system_admin': 'role-system-admin'
  };
  return roleMap[backendRole.toLowerCase()] || 'role-initiator';
};

const mapBackendRoleToRoleName = (backendRole: string): string => {
  const roleNameMap: Record<string, string> = {
    'ceo': 'CEO',
    'deputy_ceo': 'Deputy CEO',
    'gm': 'GM/VP/EVP',
    'vp': 'GM/VP/EVP',
    'evp': 'GM/VP/EVP',
    'spg_admin': 'SPG Team/Assistant Admin',
    'admin': 'SPG Team/Assistant Admin',
    'initiator': 'Initiator (Department)',
    'user': 'Initiator (Department)',
    'system_admin': 'System Admin (IT)'
  };
  return roleNameMap[backendRole.toLowerCase()] || 'Initiator (Department)';
};

const extractDepartmentFromUser = (backendUser: any): string => {
  if (backendUser.department) return backendUser.department;
  if (backendUser.workspace_name) {
    const dept = backendUser.workspace_name.split('-')[0];
    return dept.charAt(0).toUpperCase() + dept.slice(1);
  }
  if (backendUser.roles?.some((role: string) => role.includes('finance'))) return 'Finance';
  if (backendUser.roles?.some((role: string) => role.includes('it'))) return 'IT';
  return 'General';
};

const mapRoleToDesignation = (role: string): string => {
  const designationMap: Record<string, string> = {
    'ceo': 'Chief Executive Officer',
    'deputy_ceo': 'Deputy Chief Executive Officer',
    'gm': 'General Manager',
    'vp': 'Vice President',
    'evp': 'Executive Vice President',
    'spg_admin': 'Assistant Admin',
    'admin': 'Administrator',
    'initiator': 'Department Head',
    'user': 'Employee',
    'system_admin': 'System Administrator'
  };
  return designationMap[role.toLowerCase()] || 'Employee';
};

const generateEmployeeId = (userId: string): string => {
  // Generate a simple employee ID from user ID
  const numericPart = userId.replace(/\D/g, '').slice(-3).padStart(3, '0');
  return `EMP${numericPart}`;
};
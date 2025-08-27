import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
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
  return useQuery<FetchUsersResponse>({
    queryKey: ['rbac', 'users', params],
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

      const searchParams = new URLSearchParams();
      if (params?.department) searchParams.set('department', params.department);
      if (params?.role_id) searchParams.set('role_id', params.role_id);
      if (params?.status) searchParams.set('status', params.status);
      if (params?.search) searchParams.set('search', params.search);
      if (params?.page) searchParams.set('page', String(params.page));
      if (params?.limit) searchParams.set('limit', String(params.limit));
      if (params?.include_inactive) searchParams.set('include_inactive', 'true');

      const url = `/rbac/users${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const data = await response.json();
      return data;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};
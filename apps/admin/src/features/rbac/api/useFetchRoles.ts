import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { Role } from '../model/types';

// Mock data matching the RBAC matrix structure
const mockRoles: Role[] = [
  {
    id: 'role-spg-admin',
    name: 'SPG Team/Assistant Admin',
    description: 'SPG team members with full AOP and proposal management access',
    category: 'admin',
    hierarchy_level: 5,
    is_system_role: false,
    permissions: [],
    user_count: 2,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'role-initiator',
    name: 'Initiator (Department)',
    description: 'Department employees who can create and submit proposals',
    category: 'operational',
    hierarchy_level: 4,
    is_system_role: false,
    permissions: [],
    user_count: 25,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'role-gm-vp-evp',
    name: 'GM/VP/EVP',
    description: 'General Manager, Vice President, Executive Vice President',
    category: 'management',
    hierarchy_level: 3,
    is_system_role: false,
    permissions: [],
    user_count: 8,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'role-dy-ceo',
    name: 'Deputy CEO',
    description: 'Deputy Chief Executive Officer',
    category: 'executive',
    hierarchy_level: 2,
    is_system_role: false,
    permissions: [],
    user_count: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'role-ceo',
    name: 'CEO',
    description: 'Chief Executive Officer - Final approval authority',
    category: 'executive',
    hierarchy_level: 1,
    is_system_role: false,
    permissions: [],
    user_count: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'role-system-admin',
    name: 'System Admin (IT)',
    description: 'IT system administrators with user management access',
    category: 'admin',
    hierarchy_level: 5,
    is_system_role: true,
    permissions: [],
    user_count: 3,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
];

export interface FetchRolesParams {
  category?: Role['category'];
  include_permissions?: boolean;
  include_user_count?: boolean;
  is_active?: boolean;
}

export const useFetchRoles = (params?: FetchRolesParams) => {
  return useQuery<Role[]>({
    queryKey: ['rbac', 'roles', params],
    queryFn: async () => {
      if (env.MOCK_API_RESPONSE) {
        // Apply filters to mock data
        let filteredRoles = mockRoles;
        
        if (params?.category) {
          filteredRoles = filteredRoles.filter(role => role.category === params.category);
        }
        
        return filteredRoles;
      }

      const searchParams = new URLSearchParams();
      if (params?.category) searchParams.set('category', params.category);
      if (params?.include_permissions) searchParams.set('include_permissions', 'true');
      if (params?.include_user_count) searchParams.set('include_user_count', 'true');
      if (params?.is_active !== undefined) searchParams.set('is_active', String(params.is_active));

      const url = `/rbac/roles${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch roles');
      }

      const data = await response.json();
      return data.roles || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};
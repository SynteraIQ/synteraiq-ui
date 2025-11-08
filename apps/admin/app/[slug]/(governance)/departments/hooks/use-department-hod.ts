import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';

// ============================================================================
// TYPES
// ============================================================================

export interface HODAssignment {
  department_id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  business_role_code: string;
  assigned_at: string;
}

export interface AssignHODRequest {
  user_id: string;
}

// ============================================================================
// QUERY HOOKS
// ============================================================================

/**
 * Fetches the current HOD for a department
 */
export const useDepartmentHOD = (departmentId?: string) => {
  return useQuery<HODAssignment | null>({
    queryKey: ['department-hod', departmentId],
    enabled: !!departmentId,
    queryFn: async (): Promise<HODAssignment | null> => {
      if (!departmentId) {
        return null;
      }

      try {
        const response = await fetchClient(
          `/department-memberships/departments/${departmentId}/hod`,
          {
            timeout: 10000,
          }
        );

        if (response.status === 404) {
          // No HOD assigned - this is ok
          return null;
        }

        if (response.status === 401 || response.status === 403) {
          throw new Error('You do not have permission to view department HOD');
        }

        if (!response.ok) {
          throw new Error('Unable to load department HOD. Please try again later.');
        }

        const data = await response.json();

        // Handle wrapped response: { success: true, data: { ... } }
        if (data.success && data.data) {
          return data.data;
        }

        // Handle direct response
        return data;
      } catch (error) {
        const errorMessage = (error as Error).message;

        // Don't throw for 404 - just return null
        if (errorMessage.includes('404')) {
          return null;
        }

        throw error;
      }
    },
  });
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Assigns a HOD to a department
 */
export const useAssignHOD = () => {
  const queryClient = useQueryClient();

  return useMutation<HODAssignment, Error, { departmentId: string; request: AssignHODRequest }>({
    mutationFn: async ({ departmentId, request }) => {
      const response = await fetchClient(
        `/department-memberships/departments/${departmentId}/assign-hod`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request),
          timeout: 10000,
        }
      );

      if (response.status === 401 || response.status === 403) {
        throw new Error('You do not have permission to assign department HOD');
      }

      if (response.status === 404) {
        throw new Error('Department or user not found');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to assign HOD. Please try again.');
      }

      const data = await response.json();

      // Handle wrapped response
      if (data.success && data.data) {
        return data.data;
      }

      return data;
    },
    onSuccess: (data, variables) => {
      // Invalidate the department HOD query to trigger a refetch
      queryClient.invalidateQueries({ queryKey: ['department-hod', variables.departmentId] });

      // Also invalidate department list queries in case they show HOD info
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
  });
};

/**
 * Removes HOD assignment from a department
 */
export const useRemoveHOD = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { departmentId: string }>({
    mutationFn: async ({ departmentId }) => {
      const response = await fetchClient(
        `/department-memberships/departments/${departmentId}/hod`,
        {
          method: 'DELETE',
          timeout: 10000,
        }
      );

      if (response.status === 401 || response.status === 403) {
        throw new Error('You do not have permission to remove department HOD');
      }

      if (response.status === 404) {
        throw new Error('No HOD assigned to this department');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to remove HOD. Please try again.');
      }
    },
    onSuccess: (_, variables) => {
      // Invalidate the department HOD query to trigger a refetch
      queryClient.invalidateQueries({ queryKey: ['department-hod', variables.departmentId] });

      // Also invalidate department list queries
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
  });
};

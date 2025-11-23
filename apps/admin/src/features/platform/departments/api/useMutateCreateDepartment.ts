import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';
interface DepartmentFormData {
    name: string;
    code: string;
    description?: string;
    parent_id?: string | null;
    workspace_id?: string | null;
    manager_id?: string | null;
}

interface CreateDepartmentResponse {
    id: string;
    name: string;
    code: string;
    description?: string;
    parent_department_id?: string;
    created_at: string;
}

export function useMutateCreateDepartment() {
    const queryClient = useQueryClient();

    return useMutation<CreateDepartmentResponse, Error, DepartmentFormData>({
        mutationFn: async (data) => {
            const response = await fetchClient('/core/departments', {
                method: 'POST',
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                throw new Error(errorData?.message || 'Failed to create department');
            }

            return response.json();
        },
        onSuccess: (data) => {
            // Invalidate departments query to refresh the list
            queryClient.invalidateQueries({ queryKey: ['departments'] });
            toast.success(`Department "${data.name}" created successfully`);
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to create department');
            console.error('Error creating department:', error);
        }
    });
}
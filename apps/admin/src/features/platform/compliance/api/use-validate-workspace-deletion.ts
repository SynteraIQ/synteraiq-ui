import { useMutation } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

interface ValidationDetails {
    workspace_id: string;
    can_delete: boolean;
    warnings: string[];
    blockers: string[];
    impact: Record<string, any>;
    requires_confirmation: boolean;
}

interface ValidationResponse {
    message?: string;
    code?: string;
    details?: ValidationDetails;
    // Fallback fields for simpler responses
    can_delete?: boolean;
    reason?: string;
    active_users_count?: number;
    active_resources_count?: number;
}

/**
 * Hook to validate if a workspace can be deleted
 */
export function useValidateWorkspaceDeletion() {
    return useMutation<ValidationResponse, Error, string>({
        mutationFn: async (workspaceId: string) => {
            const response = await fetchClient(`/core/workspaces/${workspaceId}/validate-deletion`, {
                method: 'POST',
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);

                // If the response has the detailed structure, return it
                if (errorData?.details) {
                    return errorData;
                }

                throw new Error(errorData?.detail || errorData?.message || 'Failed to validate workspace deletion');
            }

            return response.json();
        },
    });
}
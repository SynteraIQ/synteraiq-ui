import { ApprovalAction, ApprovalReason } from '@/src/features/approvals/model/types';
import { fetchClient } from '@/src/utils/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface ExecuteApprovalActionParams {
  id: string;
  action: ApprovalAction;
  reason?: ApprovalReason;
  note?: string;
}

export const useMutateExecuteApprovalAction = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, ExecuteApprovalActionParams>({
    mutationFn: async ({ id, action, reason, note }) => {
      const response = await fetchClient(`/finance/capex/approvals/requests/${id}/${action}`, {
        method: 'POST',
        body: JSON.stringify({ reason, note }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || `Failed to execute approval action: ${action}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    },
  });
};
import { Attachment } from '@synteraiq/design-system';
import { useMutateCapexAutofill } from '@/src/features/playbooks/capex/proposals/api/useMutateCapexAutofill';
import { AutofillCapexRequest, AutofillCapexResponse } from '@/types/capex/autofill-capex';

export type AutofillResult =
    | { success: true; data: AutofillCapexResponse }
    | { success: false; error: string };

export const useHandleSmartAutoFill = (
    attachments: Attachment[],
    autofillContext: string,
    proposalType: "budgeted" | "unbudgeted" = "unbudgeted",
    aopId?: string,
    category?: AutofillCapexRequest['category'],
    priority?: AutofillCapexRequest['priority'],
    onAutofillResponse?: (result: AutofillResult) => void
) => {
    const mutation = useMutateCapexAutofill();

    const handleSmartAutoFill = async (field?: string) => {
        const files = attachments
            .filter(att => att?.file instanceof File)
            .map(att => att.file as File);

        if (files.length === 0) {
            const errorResult: AutofillResult = {
                success: false,
                error: 'Please upload at least one file'
            };
            onAutofillResponse?.(errorResult);
            return;
        }

        try {
            const data = await mutation.mutateAsync({
                files,
                proposal_type: proposalType,
                aop_id: aopId,
                category,
                priority,
                additional_context: autofillContext || 'Please analyze the uploaded files and provide CapEx proposal details.',
                field: field || undefined
            });

            const successResult: AutofillResult = {
                success: true,
                data
            };
            onAutofillResponse?.(successResult);
        } catch (error) {
            console.error('Error in smart auto-fill:', error);
            const errorResult: AutofillResult = {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to auto-fill form'
            };
            onAutofillResponse?.(errorResult);
        }
    };

    return {
        handleSmartAutoFill,
        isLoadingAutoFill: mutation.isPending
    };
}
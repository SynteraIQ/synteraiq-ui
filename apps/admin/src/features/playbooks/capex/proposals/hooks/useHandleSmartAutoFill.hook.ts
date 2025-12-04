import { useState } from 'react';
import { Attachment, appendToFormData } from '@synteraiq/design-system';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { buildPlaybookEndpoint } from '@/src/features/platform/common/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';
import {
    AutofillCapexRequest,
    AutofillCapexResponse,
    AutofillJobKickoffResponse,
    AutofillJobStatusResponse
} from '../model/autofill-types';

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
    const { playbookSlug } = usePlaybookRoute();
    const [isLoadingAutoFill, setIsLoadingAutoFill] = useState(false);

    const pollJob = async (jobId: string, attempts = 45, intervalMs = 2000): Promise<AutofillCapexResponse> => {
        for (let attempt = 0; attempt < attempts; attempt++) {
            const statusEndpoint = buildPlaybookEndpoint(playbookSlug, 'autofill', `jobs/${jobId}`);
            const statusResp = await fetchClient(statusEndpoint, { method: 'GET', silentError: true });
            const statusData = await statusResp.json() as AutofillJobStatusResponse;

            if (statusData.status === 'succeeded' && statusData.result) {
                return statusData.result;
            }
            if (statusData.status === 'failed') {
                throw new Error(statusData.error || 'Autofill job failed');
            }
            await new Promise(resolve => setTimeout(resolve, intervalMs));
        }
        throw new Error('Autofill job timed out. Please try again.');
    };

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
            setIsLoadingAutoFill(true);

            if (!playbookSlug) {
                throw new Error('playbookSlug is required for autofill');
            }

            const formData = new FormData();
            files.forEach((file) => {
                formData.append('files', file);
            });

            const requestPayload: AutofillCapexRequest = {
                files,
                proposal_type: proposalType,
                aop_id: aopId,
                category,
                priority,
                additional_context: autofillContext || 'Please analyze the uploaded files and provide CapEx proposal details.',
                field: field || undefined
            };

            const { files: _, ...restData } = requestPayload;
            appendToFormData(formData, restData, { priority: 'medium' });

            const endpoint = buildPlaybookEndpoint(playbookSlug, 'autofill', 'async');
            const kickoffResp = await fetchClient(endpoint, {
                method: 'POST',
                body: formData,
                silentError: true,
                timeout: 5000
            });

            if (!kickoffResp.ok) {
                const err = await kickoffResp.json().catch(() => null);
                throw new Error(err?.detail || 'Failed to start autofill job');
            }

            const kickoffData = await kickoffResp.json() as AutofillJobKickoffResponse;
            const data = await pollJob(kickoffData.job_id);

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
        } finally {
            setIsLoadingAutoFill(false);
        }
    };

    return {
        handleSmartAutoFill,
        isLoadingAutoFill
    };
}

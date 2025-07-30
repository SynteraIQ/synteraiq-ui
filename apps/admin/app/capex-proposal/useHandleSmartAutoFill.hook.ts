import { useState } from 'react';
import { Attachment } from '@synteraiq/ui-kit/shared/form/Attachments';
import { getToken } from '@/lib/api';
import { toast } from 'sonner';
import { env } from '@/config/env';


interface FullAutofillResult {
    files_processed: number;
    text_extracted: boolean;
    suggestion: {
        suggestion: {

            Description?: string;
            "Cost Details"?: string;
            Justification?: string;
            "Project Type"?: string;
            Roi?: string;
            Department?: string;
            Priority?: string;
            Timeline?: string;
            raw?: string; // present if parsing failed
            [key: string]: string | undefined; // allow for possible extra fields

        }
    };
}

export const useHandleSmartAutoFill = (attachments: Attachment[], autofillContext: string, updateFormData: (data: any) => void) => {
    const [isLoadingAutoFill, setIsLoadingAutoFill] = useState(false);

    const handleSmartAutoFill = async () => {
        setIsLoadingAutoFill(true);
        const data = await fetchSmartAutoFill();
        console.log(data);

        if (data) {
            updateFormData({
                proposal_number: data?.suggestion?.suggestion?.["Proposal Number"],
                description: data?.suggestion?.suggestion?.Description,
                business_case: data?.suggestion?.suggestion?.Justification,
                cost_details: data?.suggestion?.suggestion?.["Cost Details"],
                expected_roi: data?.suggestion?.suggestion?.Roi,
            });

        } else {
            toast.error('Could not smart auto-fill');
        }
        setIsLoadingAutoFill(false);
    }

    const fetchSmartAutoFill = async () => {

        try {

            const token = await getToken();

            const response = await fetch(`${env.API_URL}/api/capex/autofill/full`, {
                method: 'POST',
                body: buildPayload(),
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch smart auto-fill');
            }

            const data: FullAutofillResult = await response.json();

            return data;
        } catch (error) {
            console.error('Error fetching smart auto-fill:', error);
            return null;
        }
    }


    const buildPayload = () => {
        const formData = new FormData();
        for (const file of attachments) {
            formData.append('files', file.file); // 'files' matches the parameter name in the FastAPI endpoint
        }

        formData.append('context', autofillContext);

        return formData;
    }


    return { handleSmartAutoFill, isLoadingAutoFill };
}
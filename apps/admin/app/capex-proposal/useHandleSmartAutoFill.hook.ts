import { useState } from 'react';
import { Attachment } from '@synteraiq/design-system';
import { getToken } from '@/lib/api';
import { toast } from 'sonner';
import { env } from '@/config/env';


interface FullAutofillResult {
    success: boolean;
    capex_form: {
        proposal_number: {
            proposal_number: string;
            components?: any;
            alternative_formats?: any[];
        };
        estimated_cost: {
            total_estimate: number;
            currency: string;
            costs: any[];
        };
        roi_analysis: any;
        description: {
            description: string;
            executive_summary: string;
            key_points: string[];
        };
        justification: {
            justification: string;
            key_arguments: string[];
            risk_mitigation: string;
        };
        form_data: {
            filled_form: {
                fiscal_year?: string;
                proposal_number?: string;
                project_description?: string;
                business_justification?: string;
                total_cost?: number;
                [key: string]: any;
            };
            confidence_scores?: any;
            validation?: any;
        };
    };
    processing_time: number;
    overall_confidence: number;
    completed_steps: string[];
    errors: string[];
    timestamp: string;
}

export const useHandleSmartAutoFill = (attachments: Attachment[], autofillContext: string, updateFormData: (data: any) => void) => {
    const [isLoadingAutoFill, setIsLoadingAutoFill] = useState(false);

    const handleSmartAutoFill = async () => {
        setIsLoadingAutoFill(true);
        const data = await fetchSmartAutoFill();
        console.log(data);

        if (data && data.success) {
            const { capex_form } = data;
            
            // Extract data from the response
            const formUpdate = {
                proposal_number: capex_form.proposal_number?.proposal_number || '',
                description: capex_form.description?.description || '',
                business_case: capex_form.justification?.justification || '',
                cost_details: `Total Estimate: ${capex_form.estimated_cost?.currency || 'USD'} ${capex_form.estimated_cost?.total_estimate || 0}`,
                expected_roi: capex_form.roi_analysis ? JSON.stringify(capex_form.roi_analysis) : '',
                // Additional fields from form_data if available
                ...capex_form.form_data?.filled_form
            };
            
            updateFormData(formUpdate);
            toast.success('Form auto-filled successfully');
        } else {
            toast.error('Could not smart auto-fill');
        }
        setIsLoadingAutoFill(false);
    }

    const fetchSmartAutoFill = async () => {

        try {

            const token = await getToken();

            const response = await fetch(`${env.API_URL}/api/agents/capex/autofill`, {
                method: 'POST',
                body: buildPayload(),
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
                console.error('API Error:', errorData);
                throw new Error(errorData.detail || 'Failed to fetch smart auto-fill');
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

        formData.append('user_context', autofillContext || 'Please analyze the uploaded files and provide CapEx proposal details.');

        return formData;
    }


    return { handleSmartAutoFill, isLoadingAutoFill };
}
import { useState } from 'react';
import { Attachment } from 'ui-kit/shared/form/Attachments';
import { getToken } from '@/lib/api';


interface FullAutofillResult {
    files_processed: number;
    text_extracted: boolean;
    suggestion: {
        suggestion: {

            Description?: string;
            "Cost Details"?: string;
            Justification?: string;
            "Project Type"?: string;
            Department?: string;
            Priority?: string;
            Timeline?: string;
            raw?: string; // present if parsing failed
            [key: string]: string | undefined; // allow for possible extra fields

        }
    };
}

export const useHandleSmartAutoFill = (attachments: Attachment[], updateFormData: (data: any) => void) => {
    const [isLoadingAutoFill, setIsLoadingAutoFill] = useState(false);

    const handleSmartAutoFill = async () => {
        setIsLoadingAutoFill(true);
        const data = await fetchSmartAutoFill();

        if (data) {
            updateFormData({
                description: data?.suggestion?.suggestion?.Description,
                business_case: data?.suggestion?.suggestion?.Justification,
                cost_details: data?.suggestion?.suggestion?.["Cost Details"],
            });

        } else {
            updateFormData({
                error: 'Could not smart auto-fill'
            });
        }
        setIsLoadingAutoFill(false);
    }

    const fetchSmartAutoFill = async () => {
        return {
            "suggestion": {
                "files_processed": 1,
                "text_extracted": true,
                "suggestion": {
                    "Description": "** Upgrade server infrastructure to enhance performance and reliability, ensuring the IT department can meet increasing demands.\n\n**Cost Details:** $150,000 total - allocated for purchasing new servers, upgrading existing hardware, and implementing necessary software updates to improve system performance.\n\n**Justification:** The current server infrastructure",
                }
            }
        }
        // try {



        //     const token = await getToken();

        // const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/capex/autofill/full`, {
        //     method: 'POST',
        //     body: buildPayload(),
        //     headers: {
        //         'Authorization': `Bearer ${token}`
        //     }
        // });
        // const data: FullAutofillResult = await response.json();

        // mock the data since I don't have an api call
        // await new Promise(resolve => setTimeout(resolve, 2000));
        // const data: FullAutofillResult = {
        //     files_processed: 1,
        //     text_extracted: true,
        //     suggestion: {
        //         Description: 'Test Description',
        //         Justification: 'Test Justification',
        //         "Cost Details": 'Test Cost Details'
        //     }
        // };
        // console.log(data);

        // return data;
        // } catch (error) {
        //     console.error('Error fetching smart auto-fill:', error);
        // }
    }


    const buildPayload = () => {
        const formData = new FormData();
        for (const file of attachments) {
            formData.append('files', file.file); // 'files' matches the parameter name in the FastAPI endpoint
        }

        // I'm not sure what to put in the notes at the moment
        [''].forEach(note => {
            formData.append('user_notes', note);
        });

        return formData;
    }


    return { handleSmartAutoFill, isLoadingAutoFill };
}
import { AccountSetupFormValues } from "./schema";

export interface CreateAccountRequest extends AccountSetupFormValues {
    
}

export interface CreateAccountResponse {
    success: boolean;
    message: string;
    account_id?: string;
    workspace_id?: string;
}

// Type for individual domain
export type Domain = {
    id: string;
    name: string;
    description: string;
};

// Type for complete setup data
export type SetupData = {
    domains: Domain[];
    workspaceName: string;
    region: string;
    admin_email: string;
    admin_password: string;
    admin_first_name: string;
    admin_last_name: string;
    account_type: string;
};
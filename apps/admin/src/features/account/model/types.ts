import { AccountSetupFormValues } from "./schema";

export interface CreateAccountRequest extends AccountSetupFormValues {
    
}

export interface AccountError {
    message: string;
    field?: string;
}

export interface CreateAccountResponse {
    success: boolean;
    error?: AccountError[];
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
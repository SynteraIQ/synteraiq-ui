import { useQuery } from "@tanstack/react-query";



// Account type option interface
export interface AccountTypeOption {
    value: string;
    label: string;
    description: string;
}

// Mock data for account types
const MOCK_ACCOUNT_TYPES: AccountTypeOption[] = [
    {
        value: "INDIVIDUAL",
        label: "Individual",
        description: "Individual/personal accounts"
    },
    {
        value: "BUSINESS",
        label: "Business",
        description: "Business accounts"
    },
    {
        value: "ENTERPRISE",
        label: "Enterprise",
        description: "Enterprise-level accounts"
    },
    {
        value: "DEMO",
        label: "Demo",
        description: "Demo accounts for testing"
    },
    {
        value: "INTERNAL",
        label: "Internal",
        description: "Internal company accounts"
    }
];

// Mock fetch function that simulates API delay
const fetchAccountTypes = async (): Promise<AccountTypeOption[]> => {
    // const response = await fetchClient("/account/metadata/account-types");
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return mock data
    // TODO: Replace with actual API call when backend is ready
    return MOCK_ACCOUNT_TYPES;
};

/**
 * Hook to fetch available account types
 * Currently returns mocked data - will be replaced with actual API call
 */
export const useFetchAccountType = () => {
    return useQuery<AccountTypeOption[], Error>({
        queryKey: ["account-types"],
        queryFn: fetchAccountTypes,
        staleTime: 1000 * 60 * 5, // Consider data stale after 5 minutes
        gcTime: 1000 * 60 * 10, // Keep in cache for 10 minutes
        refetchOnWindowFocus: false,
    });
};
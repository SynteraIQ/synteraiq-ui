import { useMutation } from "@tanstack/react-query";
import { fetchClient } from "@/src/features/platform/common/utils/api-client";
import type { CreateAccountRequest, CreateAccountResponse } from "../model/types";


export const useMutateCreateAccount = () => {
    return useMutation<CreateAccountResponse, Error, CreateAccountRequest>({
        mutationFn: async (data: CreateAccountRequest) => {
            // Use real API endpoint
            const response = await fetchClient("/core/accounts/create", {
                method: "POST",
                body: JSON.stringify(data),
                authRequired: true,
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                throw new Error(errorData?.message || 'Failed to create account');
            }

            const responseData = await response.json();
            return responseData;
        },
    });
};
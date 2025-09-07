import { useMutation } from "@tanstack/react-query";
import { fetchClient } from "@/src/utils/api-client";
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

            if (!response.success) {
                throw new Error(response.message || 'Failed to create account');
            }

            return response;
        },
    });
};
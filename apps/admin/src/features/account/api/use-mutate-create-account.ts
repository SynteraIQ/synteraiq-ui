import { useMutation } from "@tanstack/react-query";
import { fetchClient } from "@/src/utils/api-client";
import type { CreateAccountRequest, CreateAccountResponse } from "../model/types";


export const useMutateCreateAccount = () => {
    return useMutation<CreateAccountResponse, Error, CreateAccountRequest>({
        mutationFn: async (data: CreateAccountRequest) => {
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Mock successful account creation
            const response = {
                success: true,
                message: "Account created successfully",
                account_id: `acc_${Date.now()}`,
                workspace_id: `ws_${Date.now()}`,
            };

            return response;
            
            // const response = await fetchClient("/accounts/create", {
            //     method: "POST",
            //     body: JSON.stringify(data),
            // });

            // return response.json();
        },
    });
};
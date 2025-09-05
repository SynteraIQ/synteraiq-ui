import { useMutation } from "@tanstack/react-query";
import { fetchClient } from "@/src/utils/api-client";
import type { CreateAccountRequest, CreateAccountResponse } from "../model/types";


export const useMutateCreateAccount = () => {
    return useMutation<CreateAccountResponse, Error, CreateAccountRequest>({
        mutationFn: async (data: CreateAccountRequest) => {
            const response = {
                success: false,
                message: "Something went wrong",
               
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
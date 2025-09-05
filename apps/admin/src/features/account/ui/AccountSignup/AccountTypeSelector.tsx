"use client";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Description,
} from "@synteraiq/design-system";
import { Loader2, Briefcase } from "lucide-react";
import { useFetchAccountType } from "@/src/features/account/api/useFetchAccountType";

interface AccountTypeSelectorProps {
    value: string;
    onChange: (value: string) => void;
    error?: string;
}

export const AccountTypeSelector = ({
    value,
    onChange,
    error,
}: AccountTypeSelectorProps) => {
    // Fetch account types
    const { data: accountTypes, isLoading: isLoadingAccountTypes } = useFetchAccountType();

    return (
        <div>
            <label className="block text-xs font-medium text-foreground mb-1">
                Account Type*
            </label>
            {isLoadingAccountTypes ? (
                <div className="flex py-4">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    <span className="ml-2 text-xs text-muted-foreground">Loading account types...</span>
                </div>
            ) : (
                <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10 pointer-events-none" />
                    <Select value={value} onValueChange={onChange}>
                        <SelectTrigger className="h-12 text-xs pl-10  pr-3 text-left [&>span]:truncate [&>span]:text-left">
                            <SelectValue placeholder="Select an account type" />
                        </SelectTrigger>
                        <SelectContent className="max-h-[300px] ">
                            {accountTypes?.map((type) => (
                                <SelectItem
                                    key={type.value}
                                    value={type.value}
                                    className="text-xs"
                                >
                                    <div className="flex flex-col ">
                                        <span className="font-medium">{type.label}</span>
                                        {type.description && (
                                            <span className="text-xs text-muted-foreground mt-0.5">
                                                {type.description}
                                            </span>
                                        )}
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            )}
            {error && (
                <Description error>{error}</Description>
            )}
        </div>
    );
};
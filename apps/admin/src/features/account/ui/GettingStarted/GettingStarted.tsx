"use client";

import { useAuth } from "@/src/providers/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Button,
    Card,
    CardContent,
} from "@synteraiq/design-system";
import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useMutateCreateAccount } from "../../api/use-mutate-create-account";
import { accountSetupSchema, type AccountSetupFormValues } from "../../model/schema";
import { AccountSetupStep } from "./AccountSetupStep";
import { CredentialsStep } from "./CredentialsStep";

export const GettingStarted = () => {
    const [stepCompleted, setStepCompleted] = useState(false);
    const [error, setError] = useState<string>("");
    const createAccountMutation = useMutateCreateAccount();
    
    // Get user data first
    const { login, user } = useAuth();

    // Extract account info from user context or localStorage
    const getStoredUserInfo = () => {
        try {
            const stored = localStorage.getItem('user_info');
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    };

    const storedUserInfo = getStoredUserInfo();
    const userEmail = user?.email || storedUserInfo?.email || "";
    
    // Extract company name from email domain (e.g., "john@acme.com" → "Acme")
    const extractCompanyFromEmail = (email: string) => {
        if (!email) return "";
        const domain = email.split('@')[1];
        if (!domain) return "";
        const company = domain.split('.')[0];
        
        // Handle special cases for known companies
        const specialCases: { [key: string]: string } = {
            'synteraiq': 'SynteraIQ',
            'syntera': 'Syntera',
            'gmail': 'Gmail',
            'outlook': 'Outlook',
            'hotmail': 'Hotmail',
            'yahoo': 'Yahoo'
        };
        
        return specialCases[company.toLowerCase()] || company.charAt(0).toUpperCase() + company.slice(1);
    };

    const defaultAccountName = storedUserInfo?.account_name || extractCompanyFromEmail(userEmail) || "My Company";
    const currentSlug = storedUserInfo?.account_slug || "";
    
    // Generate a proper slug from the account name (lowercase, with dashes)
    const generateSlug = (name: string) => {
        return name.toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')  // Remove special chars except spaces and dashes
            .replace(/\s+/g, '-')          // Replace spaces with dashes
            .replace(/-+/g, '-')           // Replace multiple dashes with single dash
            .replace(/^-|-$/g, '');        // Remove leading/trailing dashes
    };
    
    const defaultSlug = currentSlug || generateSlug(defaultAccountName);

    const initialData: AccountSetupFormValues = {
        admin_email: "",
        admin_password: "",
        company_name: defaultAccountName,  // Pre-populate from account or email  
        slug: defaultSlug,                 // Pre-populate with lowercase slug
        account_type: "business",  // Default from signup
        admin_first_name: user?.first_name || storedUserInfo?.first_name || "",
        admin_last_name: user?.last_name || storedUserInfo?.last_name || "",
        // New business setup fields
        industry: "",
        business_size: "",
        is_admin: true,
        admin_invite_email: "",
    };

    // Initialize form with react-hook-form and Zod validation
    const {
        formState: { errors },
        trigger,
        setValue,
        getValues,
        watch,
        handleSubmit,
    } = useForm<AccountSetupFormValues>({
        resolver: zodResolver(accountSetupSchema),
        defaultValues: initialData,
        mode: "onChange",
    });

    // Watch all form values to pass to child components
    const formData = watch();

    // Function to update step completion status
    const updateStepCompleted = useCallback((stepId: string, completed: boolean) => {
        setStepCompleted(completed);
    }, []);

    // Handle form submission
    const onSubmit = async (data: AccountSetupFormValues) => {
        try {
            console.log("data", data);
            const response = await createAccountMutation.mutateAsync(data);

            if (response.success) {
                toast.success("Account created successfully");
                // redirect to dashboard which will trigger the initAuth function and load the new user data
                window.location.href = "/";
            }

            if (!response.success) {
                setError(response.message || "Failed to setup account");
            }

        } catch (error) {
            console.error("Failed to setup account:", error);
        }
    };

    // Handle form submission
    const handleContinue = async () => {
        if (stepCompleted) {
            // Submit the form
            await handleSubmit(onSubmit)();
        }
    };

    // Handle account data update
    const updateAccount = useCallback((data: Partial<AccountSetupFormValues>) => {
        // Update form values for validation
        Object.entries(data).forEach(([key, value]) => {
            setValue(key as keyof AccountSetupFormValues, value as any);
        });
    }, [setValue]);


    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-accent/10 px-4 py-8">
            <div className="mx-auto max-w-3xl space-y-8">
                {/* Header */}
                <div className="text-center">
                    <h1 className="text-2xl font-semibold text-foreground">Complete Your Setup</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Configure your SynteraIQ account to get started.
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        You can skip this setup and complete it later if needed.
                    </p>
                </div>


                {/* Step Content */}
                <Card className="min-h-[420px] shadow-lg border-2">
                    <CardContent className="p-2">
                        <AccountSetupStep
                            stepId="account"
                            setStepCompleted={updateStepCompleted}
                            trigger={trigger}
                            getValues={getValues}
                            formData={formData}
                            errors={errors}
                            onUpdateAccount={updateAccount}
                        />
                    </CardContent>
                    {error && (
                        <div className="mt-6">
                            <p className="text-sm text-red-500">
                                {error}
                            </p>
                        </div>
                    )}
                </Card>

                {/* Navigation */}
                <div className="flex justify-between">
                    <Button
                        variant="ghost"
                        onClick={() => window.location.href = '/'}
                        className="h-11 px-6 text-muted-foreground hover:text-foreground"
                    >
                        Skip for now
                    </Button>
                    <Button
                        onClick={handleContinue}
                        disabled={!stepCompleted || createAccountMutation.isPending}
                        className="h-11 min-w-[140px] px-6 text-base font-medium"
                    >
                        {createAccountMutation.isPending ? (
                            "Creating..."
                        ) : (
                            "Complete Setup"
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
};
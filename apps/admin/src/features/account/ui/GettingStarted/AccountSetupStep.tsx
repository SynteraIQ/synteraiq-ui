"use client";

import {
    Description,
    Input
} from "@synteraiq/design-system";
import { User, Building2, Monitor } from "lucide-react";
import { useEffect, useCallback } from "react";
import { accountSetupSchema, type AccountSetupFormValues } from "../../model/schema";
import { AccountTypeSelector } from "./AccountTypeSelector";

// Props for the component
interface AccountSetupStepProps {
    stepId: string;
    setStepCompleted: (stepId: string, completed: boolean) => void;
    getValues: any; // Trigger function from parent form
    trigger: any; // Trigger function from parent form
    formData: AccountSetupFormValues;
    errors: any;
    onUpdateAccount: (data: Partial<AccountSetupFormValues>) => void;
}

export const AccountSetupStep = ({
    stepId,
    setStepCompleted,
    getValues,
    trigger,
    formData,
    errors,
    onUpdateAccount,
}: AccountSetupStepProps) => {


    const AccountSetupFields = {
        company_name: "company_name",
        slug: "slug",
        is_admin: "is_admin",
        admin_invite_email: "admin_invite_email",
    } as const;

    const validateCanContinue = useCallback(async () => {
        // Define the required fields for this step
        const stepSchema = accountSetupSchema.pick({
            company_name: true,    // Account name
            slug: true,            // Account URL slug
            is_admin: true,        // Admin confirmation
            // Only require admin email if they're not admin
            ...(formData.is_admin === false && { admin_invite_email: true }),
        });

        const allValues = getValues();
        const isValid = stepSchema.safeParse(allValues);
        
        console.log("Validating form:", {
            values: allValues,
            isValid: isValid.success,
            errors: isValid.error?.issues
        });

        // Update step completion status
        setStepCompleted(stepId, isValid.success);
    }, [formData.is_admin, getValues, stepId, setStepCompleted]);

    // Update form data helper function
    const updateFormData = async (key: keyof AccountSetupFormValues, value: string | boolean) => {
        // Handle boolean conversion for is_admin field
        const convertedValue = key === "is_admin" ? (value === "true" || value === true) : value;
        onUpdateAccount({ [key]: convertedValue });
        // Trigger validation AFTER updating the value
        await trigger(key);
        validateCanContinue();
    };

    // Validate on mount to handle pre-populated values
    useEffect(() => {
        // Always validate to ensure step completion status is set
        console.log("Running validation on mount/change");
        validateCanContinue();
    }, [formData.company_name, formData.slug, formData.is_admin]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="">
            {/* Section Header */}
            <div className="text-center mb-6">
                <h2 className="text-lg font-semibold text-foreground">Account Setup</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Customize your account name and URL, then confirm admin role
                </p>
            </div>

            <div className="space-y-4">

                {/* Account Info - Side by side layout */}
                <div className="space-y-3">
                    {/* Account Name */}
                    <div className="flex items-center gap-4">
                        <div className="w-24">
                            <label className="text-sm font-medium text-foreground">
                                Name*
                            </label>
                        </div>
                        <div className="flex-1">
                            <Input
                                type="text"
                                placeholder="Enter account name"
                                value={formData.company_name}
                                onChange={(e) => updateFormData("company_name", e.target.value)}
                                required
                                className="h-9 text-sm"
                            />
                            {errors.company_name && (
                                <Description error>{errors.company_name.message}</Description>
                            )}
                        </div>
                        {formData.company_name && (
                            <div className="text-sm text-muted-foreground">
                                "{formData.company_name}"
                            </div>
                        )}
                    </div>

                    {/* Account URL */}
                    <div className="flex items-center gap-4">
                        <div className="w-24">
                            <label className="text-sm font-medium text-foreground">
                                URL*
                            </label>
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-1 border border-input rounded-md overflow-hidden">
                                <span className="text-sm text-muted-foreground px-3 py-2 bg-muted">synteraiq.com/</span>
                                <Input
                                    type="text"
                                    placeholder="your-company"
                                    value={formData.slug}
                                    onChange={(e) => {
                                        const slug = e.target.value
                                            .toLowerCase()
                                            .replace(/[^a-z0-9\s-]/g, '')
                                            .replace(/\s+/g, '-')
                                            .replace(/-+/g, '-')
                                            .replace(/^-|-$/g, '');
                                        updateFormData("slug", slug);
                                    }}
                                    required
                                    className="h-9 text-sm border-none shadow-none flex-1"
                                />
                            </div>
                            {errors.slug && (
                                <Description error>{errors.slug.message}</Description>
                            )}
                        </div>
                        {formData.slug && (
                            <div className="text-sm text-muted-foreground">
                                synteraiq.com/{formData.slug}
                            </div>
                        )}
                    </div>
                </div>


                {/* Admin Role Confirmation */}
                <div className="border border-border rounded-lg p-3">
                    <h3 className="text-sm font-medium text-foreground mb-2">Are you the account admin?</h3>
                    <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                            <input
                                type="radio"
                                id="is_admin_yes"
                                name="is_admin"
                                checked={formData.is_admin === true}
                                onChange={() => updateFormData("is_admin", "true")}
                                className="h-4 w-4 text-primary"
                            />
                            <label htmlFor="is_admin_yes" className="text-sm text-foreground">
                                Yes, I'm the admin
                            </label>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                            <input
                                type="radio"
                                id="is_admin_no"
                                name="is_admin"
                                checked={formData.is_admin === false}
                                onChange={() => updateFormData("is_admin", "false")}
                                className="h-4 w-4 text-primary"
                            />
                            <label htmlFor="is_admin_no" className="text-sm text-foreground">
                                No, invite someone else
                            </label>
                        </div>
                    </div>
                    
                    {formData.is_admin === false && (
                        <div className="mt-3 pt-2 border-t border-border">
                            <Input
                                type="email"
                                placeholder="Admin email address"
                                value={formData.admin_invite_email || ""}
                                onChange={(e) => updateFormData("admin_invite_email", e.target.value)}
                                required
                                className="h-9 text-sm"
                            />
                            {errors.admin_invite_email && (
                                <Description error>{errors.admin_invite_email.message}</Description>
                            )}
                        </div>
                    )}
                </div>

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-xs text-blue-800">
                        💡 <strong>Note:</strong> Account URL cannot be changed later. Other settings can be modified anytime.
                    </p>
                </div>
            </div>
        </div>
    );
};
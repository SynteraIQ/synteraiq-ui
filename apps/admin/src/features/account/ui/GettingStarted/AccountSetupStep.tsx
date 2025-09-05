"use client";

import {
    Description,
    Input
} from "@synteraiq/design-system";
import { User, Building2, Monitor } from "lucide-react";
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
        admin_email: "admin_email",
        admin_password: "admin_password",
        account_type: "account_type",
        admin_first_name: "admin_first_name",
        admin_last_name: "admin_last_name",
    } as const;


    const validateCanContinue = async () => {
        // Define the fields for this step


        const stepSchema = accountSetupSchema.pick({

            account_type: true,
            admin_first_name: true,
            admin_last_name: true,
        });


        const allValues = getValues();
        const isValid = stepSchema.safeParse(allValues);

        // Update step completion status
        setStepCompleted(stepId, isValid.success);
    };

    // Update form data helper function
    const updateFormData = async (key: keyof AccountSetupFormValues, value: string) => {
        onUpdateAccount({ [key]: value });
        // Trigger validation AFTER updating the value
        await trigger(key);
        validateCanContinue();
    };

    return (
        <div className="">
            {/* Section Header */}
            <div className="text-center mb-6">
                <h2 className="text-lg font-semibold text-foreground">Account Setup</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Set up your admin account credentials
                </p>
            </div>

            <div className="space-y-4">

                {/* Name Fields in Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Admin First Name */}
                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            Admin First Name*
                        </label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="First Name of the Admin"
                                value={formData.admin_first_name}
                                onChange={(e) => updateFormData("admin_first_name", e.target.value)}
                                required
                                className="h-8 text-xs pl-10"
                            />
                        </div>
                        {errors.admin_first_name && (
                            <Description error>{errors.admin_first_name.message}</Description>
                        )}
                    </div>

                    {/* Admin Last Name */}
                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            Admin Last Name*
                        </label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Last Name of the Admin"
                                value={formData.admin_last_name}
                                onChange={(e) => updateFormData("admin_last_name", e.target.value)}
                                required
                                className="h-8 text-xs pl-10"
                            />
                        </div>
                        {errors.admin_last_name && (
                            <Description error>{errors.admin_last_name.message}</Description>
                        )}
                    </div>
                </div>

                {/* Company name and Display Name*/}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            Company Name*
                        </label>
                        <div className="relative">
                            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Full Name of the Company"
                                value={formData.company_name}
                                onChange={(e) => updateFormData("company_name", e.target.value)}
                                required
                                className="h-8 text-xs pl-10"
                            />
                        </div>
                        {errors.company_name && (
                            <Description error>{errors.company_name.message}</Description>
                        )}
                    </div>

                    {/* Display Name */}
                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            Display Name*
                        </label>
                        <div className="relative">
                            <Monitor className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Display Name of the Company"
                                value={formData.display_name}
                                onChange={(e) => updateFormData("display_name", e.target.value)}
                                required
                                className="h-8 text-xs pl-10"
                            />
                        </div>
                        {errors.display_name && (
                            <Description error>{errors.display_name.message}</Description>
                        )}
                    </div>
                </div>

                <div>
                    <AccountTypeSelector
                        value={formData.account_type}
                        onChange={(value) => updateFormData(AccountSetupFields.account_type, value)}
                        error={errors.account_type?.message}
                    />
                </div>

                {/* Info Box */}
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mt-4">
                    <p className="text-xs text-foreground font-medium mb-1">
                        Admin Account Information
                    </p>
                    <ul className="text-xs text-muted-foreground space-y-1">
                        <li>• You can add more team members after setup</li>
                        <li>• Account details can be updated in settings</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};
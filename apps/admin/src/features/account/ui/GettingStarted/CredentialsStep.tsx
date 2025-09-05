"use client";

import { Description, Input } from "@synteraiq/design-system";
import { Lock, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import {
    accountSetupSchema,
    type AccountSetupFormValues,
} from "../../model/schema";

interface CredentialsStepProps {
    stepId: string;
    setStepCompleted: (stepId: string, completed: boolean) => void;
    getValues: any;
    trigger: any;
    formData: AccountSetupFormValues;
    errors: any;
    onUpdateAccount: (data: Partial<AccountSetupFormValues>) => void;
}

export const CredentialsStep = ({
    stepId,
    setStepCompleted,
    getValues,
    trigger,
    formData,
    errors,
    onUpdateAccount,
}: CredentialsStepProps) => {
    const [confirmPassword, setConfirmPassword] = useState("");

    const validateCanContinue = async () => {
        const stepSchema = accountSetupSchema.pick({
            admin_email: true,
            admin_password: true,
        });

        const allValues = getValues();
        const isValid = stepSchema.safeParse(allValues);
        console.log("isValid", isValid);
        console.log("isValid.success", isValid.success);


        // Also validate confirm password matches
        const passwordsMatch =
            allValues.admin_password === confirmPassword;

        console.log("passwordsMatch", passwordsMatch);
        setStepCompleted(stepId, isValid.success && passwordsMatch);
    };

    const updateConfirmPassword = (value: string) => {
        setConfirmPassword(value);
    };

    const updateFormData = (key: keyof AccountSetupFormValues, value: string) => {
        trigger(key);
        onUpdateAccount({ [key]: value });
        validateCanContinue();
    };

    useEffect(() => {
        validateCanContinue();
    }, [confirmPassword]);

    return (
        <div className="space-y-6">
            {/* Section Header */}
            <div className="text-center mb-6">
                <h2 className="text-lg font-semibold text-foreground">Credentials</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Set up your admin account credentials
                </p>
            </div>

            <div className="space-y-4">
                {/* Admin Email */}
                <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                        Admin Email*
                    </label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="email"
                            value={formData.admin_email}
                            onChange={(e) => updateFormData("admin_email", e.target.value)}
                            placeholder="admin@example.com"
                            required
                            className="h-8 text-xs pl-10"
                        />
                    </div>
                    {errors.admin_email && (
                        <Description error>{errors.admin_email.message}</Description>
                    )}
                </div>

                {/* Admin Password */}
                <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                        Password*
                    </label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="password"
                            value={formData.admin_password}
                            onChange={(e) => updateFormData("admin_password", e.target.value)}
                            placeholder="••••••••"
                            required
                            className="h-8 text-xs pl-10"
                        />
                    </div>
                    {errors.admin_password && (
                        <Description error>{errors.admin_password.message}</Description>
                    )}
                </div>

                {/* Confirm Password */}
                <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                        Confirm Password*
                    </label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => {
                                updateConfirmPassword(e.target.value);
                            }}
                            placeholder="••••••••"
                            required
                            className="h-8 text-xs pl-10"
                        />
                    </div>
                    {confirmPassword &&
                        formData.admin_password !== confirmPassword && (
                            <Description error>Passwords do not match</Description>
                        )}
                </div>

                {/* Info Box */}
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mt-4">
                    <p className="text-xs text-foreground font-medium mb-1">
                        Admin Account Information
                    </p>
                    <ul className="text-xs text-muted-foreground space-y-1">
                        <li>• This account will have full administrative access</li>
                        <li>• You can add more team members after setup</li>
                        <li>• Account details can be updated in settings</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

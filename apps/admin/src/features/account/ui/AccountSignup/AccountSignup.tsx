"use client";

import {
    Button,
    Card,
    CardContent,
    Progress,
} from "@synteraiq/design-system";
import { Check, ChevronRight } from "lucide-react";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { AccountSetupStep } from "./AccountSetupStep";
import { ChooseDomainsStep } from "./ChooseDomainsStep";
import { WorkspaceStep } from "./WorkspaceStep";
import { accountSetupSchema, type AccountSetupFormValues } from "../../model/schema";
import {
    AccountError,
} from "../../model/types";
import { CredentialsStep } from "./CredentialsStep";
import { useMutateCreateAccount } from "../../api/use-mutate-create-account";
import { useAuth } from "@/src/providers/AuthContext";
import { toast } from "sonner";

// Types
type SetupStep = {
    id: string;
    title: string;
    description: string;
    completed: boolean;
};

// Step definitions
const SETUP_STEPS: SetupStep[] = [

    {
        id: "account",
        title: "Account Setup",
        description: "Admin credentials.",
        completed: false,
    },
    {
        id: "domains",
        title: "Choose Domains",
        description: "Select which iQs to enable.",
        completed: false,
    },
    {
        id: "workspace",
        title: "Workspace",
        description: "Name and region.",
        completed: false,
    }
];



export const AccountSignup = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [steps, setSteps] = useState<SetupStep[]>(SETUP_STEPS);
    const [submitErrors, setSubmitErrors] = useState<AccountError[]>([]);
    const createAccountMutation = useMutateCreateAccount();

    const initialData: AccountSetupFormValues = {
        admin_email: "",
        admin_password: "",
        company_name: "",
        display_name: "",
        account_type: "",
        admin_first_name: "",
        admin_last_name: "",
        domains: [],
        workspaceName: "",
        region: "Hyderabad",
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

    const { login } = useAuth();

    // Calculate progress
    const progressPercentage = ((currentStep + 1) / SETUP_STEPS.length) * 100;

    // Function to update step completion status
    const setStepCompleted = (stepId: string, completed: boolean) => {
        setSteps(prevSteps =>
            prevSteps.map(step =>
                step.id === stepId ? { ...step, completed } : step
            )
        );
    };

    // Handle form submission
    const onSubmit = async (data: AccountSetupFormValues) => {
        try {
            console.log("data", data);
            // const response = await createAccountMutation.mutateAsync(data);
            const response = {
                success: false,
                error: [
                    {
                        message: "Email already exists",
                        field: "admin_email"
                    }
                ]
            };
            if (response.success) {
                toast.success("Account created successfully");
                login(formData.admin_email, formData.admin_password);
            }

            if (!response.success) {
                toast.error("Failed to create account");
                setSubmitErrors(response.error || []);
            }

            const isEmailError = response.error?.some((error) => error.field === "admin_email");

            if (isEmailError) {
                setStepCompleted("credentials", false);
                setCurrentStep(0);
            }



        } catch (error) {
            console.error("Failed to create account:", error);
        }
    };

    // Handle step navigation with validation
    const handleContinue = async () => {
        const step = steps[currentStep];
        let isValid = step.completed;

        if (isValid) {
            // Check if we're on the last step
            if (currentStep === steps.length - 1) {
                // Submit the form
                await handleSubmit(onSubmit)();
            } else {
                // Move to next step
                setCurrentStep(currentStep + 1);
            }
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    // Handle workspace data update
    const updateWorkspace = (field: "workspaceName" | "region", value: string) => {
        setValue(field, value);
    };

    // Handle account data update
    const updateAccount = (data: Partial<AccountSetupFormValues>) => {
        // Update form values for validation
        Object.entries(data).forEach(([key, value]) => {
            setValue(key as keyof AccountSetupFormValues, value as any);
        });
    };

    // Render current step content
    const renderStepContent = () => {
        const step = SETUP_STEPS[currentStep];

        switch (step.id) {
            case "credentials":
                return <CredentialsStep
                    stepId={step.id}
                    setStepCompleted={setStepCompleted}
                    trigger={trigger}
                    getValues={getValues}
                    formData={formData}
                    errors={errors}
                    onUpdateAccount={updateAccount}
                />
            case "account":
                return (
                    <AccountSetupStep
                        stepId={step.id}
                        setStepCompleted={setStepCompleted}
                        trigger={trigger}
                        getValues={getValues}
                        formData={formData}
                        errors={errors}
                        onUpdateAccount={updateAccount}
                    />
                );
            case "domains":
                return (
                    <ChooseDomainsStep
                        stepId={step.id}
                        setStepCompleted={setStepCompleted}
                        formData={formData}
                        trigger={trigger}
                        errors={errors}
                        onUpdateAccount={updateAccount}
                    />
                );
            case "workspace":
                return (
                    <WorkspaceStep
                        formData={formData}
                        errors={errors}
                        onUpdateWorkspace={updateWorkspace}
                        stepId={step.id}
                        setStepCompleted={setStepCompleted}
                    />
                );

            default:
                return (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <p className="text-sm text-muted-foreground">
                            This step is coming soon
                        </p>
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-accent/10 px-4 py-8">
            <div className="mx-auto max-w-3xl space-y-8">
                {/* Header */}
                <div className="text-center">
                    <h1 className="text-2xl font-semibold text-foreground">Account Signup</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Let's configure your SynteraIQ account.
                    </p>
                </div>

                {/* Progress */}
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-muted-foreground">
                        Step {currentStep + 1} of {SETUP_STEPS.length}
                    </p>
                    <Progress value={progressPercentage} className="h-2.5 w-40" />
                </div>

                {/* Step Indicators */}
                <div className="flex gap-3 justify-center">
                    {steps.map((step, index) => (
                        <button
                            key={step.id}
                            onClick={() => setCurrentStep(index)}
                            disabled={index > currentStep}
                            className={`flex flex-1 max-w-[200px] flex-col items-start rounded-xl border-2 px-4 py-3 transition-all ${index === currentStep
                                ? "border-primary bg-primary/10 shadow-sm"
                                : index < currentStep
                                    ? "border-primary/30 bg-primary/5 hover:bg-primary/10"
                                    : "cursor-not-allowed border-border bg-background/50 opacity-60"
                                }`}
                        >
                            <div className="flex items-center gap-2 w-full">
                                <span className="text-sm font-semibold text-foreground">
                                    {step.title}
                                </span>
                                {index < currentStep && (
                                    <Check className="h-4 w-4 text-primary ml-auto" />
                                )}
                            </div>
                            <span className="text-xs text-muted-foreground mt-0.5">
                                {step.description}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Step Content */}
                <Card className="min-h-[420px] shadow-lg border-2">
                    <CardContent className="p-8">{renderStepContent()}</CardContent>
                    {submitErrors.length > 0 && (
                        <div className="mt-6">
                            <p className="text-sm text-red-500">
                                {submitErrors[0].message}
                            </p>
                        </div>
                    )}
                </Card>

                {/* Navigation */}
                <div className="flex justify-between">
                    <Button
                        variant="outline"
                        onClick={handleBack}
                        disabled={currentStep === 0}
                        className="h-11 px-6"
                    >
                        Back
                    </Button>
                    <Button
                        onClick={handleContinue}
                        disabled={!steps[currentStep].completed || createAccountMutation.isPending}
                        className="h-11 min-w-[140px] px-6 text-base font-medium"
                    >
                        {createAccountMutation.isPending ? (
                            "Creating..."
                        ) : currentStep === steps.length - 1 ? (
                            "Complete Setup"
                        ) : (
                            <>
                                Continue
                                <ChevronRight className="ml-2 h-5 w-5" />
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
};
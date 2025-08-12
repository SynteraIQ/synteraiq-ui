import { useAdvancedAutoFill } from '@/app/capex-proposal/useAdvancedAutoFill.hook';
import { useMutateCreateCapex } from '@/shared/fetch/capex/useMutateCreateCapex';
import { AopProject } from '@/types/aop';
import { CreateCapexRequest, CreateCapexResponse } from '@/types/capex/create-capex';
import { Attachment, Attachments, Button, Card, Description, filterEmptyStrings, formatCurrency, FormPreview, FormPreviewField, Input, JsonDisplay, JsonInput, Select, SelectOption, Textarea } from "@synteraiq/design-system";
import { Check, Loader2, Pencil, Sparkle } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";


interface FormCreateProposalProps {
    aopProjects: AopProject[];
    setShowForm: (show: boolean) => void;
    refetchProposals: () => void
}

export interface CreateCapexFormData extends CreateCapexRequest {
    autofill_context?: string;
}

// Zod schema for form validation
const capexFormSchema = z.object({
    name: z.string().min(1, "Proposal name is required"),
    proposal_number: z.string().optional(),
    budget_requested: z.number().min(0.01, "Budget must be greater than 0"),
    description: z.string().min(1, "Description is required"),
    aop_project_id: z.string().optional(),
    category: z.enum(['budgeted', 'unbudgeted']),
    justification: z.string().min(1, "Justification is required"),
    payback_roi: z.string().optional(),
    cost_breakdown: z.record(z.string(), z.record(z.string(), z.number())).optional(),
    attachments: z.array(z.any()).optional(),
    autofill_context: z.string().optional()
}).refine(
    (data) => {
        // If category is 'budgeted', aop_project_id must be provided and not empty
        if (data.category === 'budgeted') {
            return data.aop_project_id && data.aop_project_id.length > 0;
        }
        return true;
    },
    {
        message: "AOP Project is required for budgeted proposals",
        path: ["aop_project_id"] // This will make the error appear on the aop_project_id field
    }
);

type CapexFormValues = z.infer<typeof capexFormSchema>;

export const FormCreateProposal = ({ aopProjects, setShowForm, refetchProposals }: FormCreateProposalProps) => {

    const [isLoadingAOP, setIsLoading] = useState(false);
    const initialValues: CapexFormValues = {
        name: '',
        proposal_number: '',
        budget_requested: 0,
        description: '',
        aop_project_id: '',
        category: 'unbudgeted',  // Default to unbudgeted
        justification: '',
        payback_roi: '',
        cost_breakdown: undefined,
        attachments: [],
        autofill_context: ''
    }

    // Initialize React Hook Form
    const {
        handleSubmit: handleFormSubmit,
        watch,
        setValue,
        reset,
        formState: { errors }
    } = useForm<CapexFormValues>({
        resolver: zodResolver(capexFormSchema),
        defaultValues: initialValues
    });

    const formData = watch();
    const [attachments, setAttachments] = useState<Attachment[]>([])
    const mutationRequest = useMutateCreateCapex()

    // Updated updateFormData to work with React Hook Form
    const updateFormData = (data: Partial<CapexFormValues>) => {
        Object.keys(data).forEach((key) => {
            setValue(key as keyof CapexFormValues, data[key as keyof CapexFormValues]);
        });
    };

    const resetFormData = () => {
        reset(initialValues);
    }


    const { handleSmartAutoFill, isLoadingAutoFill } = useAdvancedAutoFill(formData as CreateCapexFormData, attachments, updateFormData);

    const [isEditing, setIsEditing] = useState(true);

    const aopProjectOptions: SelectOption[] = useMemo(() => {
        if (isLoadingAOP || aopProjects.length === 0) {
            return [];
        }

        console.log('Available AOP Projects:', aopProjects);

        return aopProjects.map(project => {
            // Use total_planned (computed from years) or fall back to total_budget
            const totalBudget = project.total_planned || project.total_budget || 0;
            return {
                value: project.id,
                label: `${project.name} - ${project.project_no} (Budget: ${formatCurrency(totalBudget)})`
            };
        });
    }, [isLoadingAOP, aopProjects]);


    // Handle AOP project selection
    const handleAOPProjectChange = (aopProjectId: string) => {
        if (!aopProjectId) {
            // Reset form if no AOP project selected
            updateFormData({
                aop_project_id: '',
                name: '',
                budget_requested: 0
            });
            return;
        }

        // Find the selected AOP project
        const selectedProject = aopProjects.find(project => project.id === aopProjectId);
        if (selectedProject) {
            // When an AOP project is selected:
            // 1. Set the project ID
            // 2. Use the project name as the proposal name
            // 3. Pre-fill budget_requested with the AOP project's total (total_planned or total_budget)
            const aopBudget = selectedProject.total_planned || selectedProject.total_budget || 0;
            console.log('Selected AOP Project:', selectedProject);
            console.log('AOP Total Budget (from total_planned or total_budget):', aopBudget);
            
            updateFormData({
                aop_project_id: aopProjectId,
                name: selectedProject.name,
                budget_requested: Number(aopBudget),
            });
        }
    };

    // Handle category change
    const handleCategoryChange = (category: 'budgeted' | 'unbudgeted') => {
        updateFormData({
            category,
            // Clear AOP project if switching to unbudgeted
            aop_project_id: category === 'unbudgeted' ? '' : formData.aop_project_id,
            // Clear project name if switching to unbudgeted
            name: category === 'unbudgeted' ? '' : formData.name
        });
    };



    const handleSubmit = async (data: CapexFormValues) => {
        try {
            setIsLoading(true);

            // Get authentication token and submit proposal


            // Maps the formData to the capexPayload
            const { autofill_context, cost_breakdown, ...rest } = data
            let capexPayload: CreateCapexRequest = rest


            // filter out empty strings
            capexPayload = filterEmptyStrings(capexPayload) as CreateCapexRequest

            if (cost_breakdown) capexPayload.cost_breakdown = cost_breakdown

            // this will throw if response is not ok
            await mutationRequest.mutateAsync(capexPayload)

            resetFormData()
            setShowForm(false);
            toast.success('Proposal submitted successfully!');
            // Refresh proposals list
            refetchProposals();

        } catch (error: any) {
            toast.error(`Failed to create proposal`);
            console.error('Error creating CapEx request:', JSON.stringify(error, null, 2));
        } finally {
            setIsLoading(false);
        }
    };

    const toggleIsEditing = () => {
        setIsEditing(!isEditing);
    }

    const onAutofill = () => {
        if (!attachments?.length) {
            toast.error("Please upload files to generate a smart autofill");
            return;
        }

        toast.info("This may take a couple of seconds...");
        handleSmartAutoFill();
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">New CapEx Proposal</h2>
                            <p className="text-xs text-gray-600 mt-1">
                                Fill out the form below to submit a new capital expenditure proposal
                            </p>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowForm(false)}
                            className="text-gray-400 hover:text-gray-600 h-6 w-6 p-0"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </Button>
                    </div>
                </div>

                <div className="p-4">
                    <form onSubmit={handleFormSubmit(handleSubmit)} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Category - Budgeted/Unbudgeted */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Category*
                                </label>
                                <Select
                                    value={formData.category || 'unbudgeted'}
                                    onValueChange={(value) => handleCategoryChange(value as 'budgeted' | 'unbudgeted')}
                                    options={[
                                        { value: 'unbudgeted', label: 'Unbudgeted' },
                                        { value: 'budgeted', label: 'Budgeted' }
                                    ]}
                                    size="sm"
                                />
                            </div>

                            {/* Proposal Name - Editable dropdown when Budgeted is selected */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Proposal Name*
                                </label>
                                {formData.category === 'budgeted' ? (
                                    <>
                                        <Select
                                            value={formData.aop_project_id || ''}
                                            onValueChange={handleAOPProjectChange}
                                            options={aopProjectOptions}
                                            placeholder={isLoadingAOP ? "Loading AOP projects..." : "Select AOP Project"}
                                            size="sm"
                                            disabled={isLoadingAOP}
                                        />
                                        {errors.aop_project_id && (
                                            <Description error>{errors.aop_project_id.message}</Description>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <Input
                                            value={formData.name}
                                            onChange={(e) => updateFormData({ name: e.target.value })}
                                            placeholder="Enter proposal name"
                                            required
                                            className="h-8 text-xs"
                                        />
                                        {errors.name && (
                                            <Description error>{errors.name.message}</Description>
                                        )}
                                    </>
                                )}
                            </div>

                            {/* Budget Available - Show when Budgeted is selected */}
                            {formData.category === 'budgeted' && formData.aop_project_id && (
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Budget Available (from AOP)
                                    </label>
                                    <Input
                                        type="text"
                                        value={(() => {
                                            const selectedProject = aopProjects.find(p => p.id === formData.aop_project_id);
                                            if (selectedProject) {
                                                // Use total_planned (computed from years) or fall back to total_budget
                                                const budget = selectedProject.total_planned || selectedProject.total_budget || 0;
                                                return formatCurrency(budget);
                                            }
                                            return 'No budget allocated';
                                        })()}
                                        readOnly
                                        className="h-8 text-xs bg-gray-50"
                                    />
                                </div>
                            )}

                            {/* Budget Requested */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Budget Requested*
                                </label>
                                <>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        value={formData.budget_requested || ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            // Parse the value as a float
                                            const numValue = value === '' ? 0 : parseFloat(value);
                                            // Update with the numeric value
                                            updateFormData({ budget_requested: numValue });
                                        }}
                                        onBlur={(e) => {
                                            // Format on blur if needed
                                            const value = e.target.value;
                                            const numValue = value === '' ? 0 : parseFloat(value);
                                            if (!isNaN(numValue) && numValue > 0) {
                                                updateFormData({ budget_requested: Math.round(numValue * 100) / 100 });
                                            }
                                        }}
                                        placeholder="Enter budget amount (e.g., 100000.50)"
                                        required
                                        className="h-8 text-xs"
                                    />
                                    {errors.budget_requested && (
                                        <Description error>{errors.budget_requested.message}</Description>
                                    )}
                                </>
                            </div>


                        </div>

                        {/* User & Input Files */}
                        <Card className="p-4">
                            <div className="mb-4">
                                <h3 className="text-sm font-medium text-gray-900 mb-2">User & Input Files</h3>
                                <p className="text-xs text-gray-600 mb-4">
                                    Upload your files and provide context that will be used to generate the autofill for your proposal details.
                                </p>
                            </div>

                            {/* Autofill Context */}
                            <div className="mb-4">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Autofill Context
                                </label>
                                <Textarea
                                    value={formData.autofill_context || ''}
                                    onChange={(e) => updateFormData({ autofill_context: e.target.value })}
                                    placeholder="Provide additional context, requirements, or specific details that should be considered when generating the autofill..."
                                    rows={3}
                                    className="text-xs"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    This context will be used along with your uploaded files to generate more accurate autofill suggestions.
                                </p>
                            </div>

                            {/* Attachments */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Upload Files
                                </label>
                                <Attachments
                                    attachments={attachments}
                                    setAttachments={setAttachments}
                                />
                            </div>
                        </Card>

                        <div>

                            <FormPreview
                                title="Proposal Details"
                                isEditing={isEditing}
                                action={
                                    <Button variant="ghost" size="icon" type="button" className="flex" onClick={toggleIsEditing}>
                                        {isEditing ? (
                                            <>
                                                <Check className="h-4 w-4" />

                                            </>
                                        ) : (
                                            <>
                                                <Pencil className="h-4 w-4" />

                                            </>
                                        )}
                                    </Button>
                                }
                            >
                                <FormPreviewField
                                    name="Proposal Number"
                                    value={formData.proposal_number?.toString() || ''}
                                    error={errors.proposal_number?.message}

                                >
                                    <Input
                                        type="text"
                                        value={formData.proposal_number || ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            updateFormData({ proposal_number: value || undefined });
                                        }}
                                        placeholder="e.g., CPX-2024-01-001"
                                        className="h-8 text-xs"
                                    />
                                </FormPreviewField>
                                <FormPreviewField
                                    name="Expected ROI (%)"
                                    value={formData.payback_roi?.toString() || ''}
                                    error={errors.payback_roi?.message}

                                >
                                    <Input
                                        type="text"
                                        value={formData.payback_roi || ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            updateFormData({ payback_roi: value });
                                        }}
                                        placeholder="e.g., 15% over 2 years"
                                        className="h-8 text-xs"
                                    />
                                </FormPreviewField>
                                <FormPreviewField
                                    name="Description *"
                                    value={formData.description}
                                    error={errors.description?.message}
                                >
                                    <>
                                        <Textarea
                                            value={formData.description}
                                            onChange={(e) => updateFormData({ description: e.target.value })}
                                            placeholder="Describe the proposal in detail"
                                            rows={3}
                                            required
                                            className="text-xs"
                                        />
                                        {errors.description && (
                                            <Description error>{errors.description.message}</Description>
                                        )}
                                    </>

                                </FormPreviewField>
                                <FormPreviewField
                                    name="Justification *"
                                    value={formData.justification}
                                    error={errors.justification?.message}
                                >
                                    <>
                                        <Textarea
                                            value={formData.justification}
                                            onChange={(e) => updateFormData({ justification: e.target.value })}
                                            placeholder="Explain the business case and benefits"
                                            rows={4}
                                            required
                                            className="text-xs"
                                        />
                                        {errors.justification && (
                                            <Description error>{errors.justification.message}</Description>
                                        )}
                                    </>

                                </FormPreviewField>
                                <FormPreviewField
                                    name="Cost Details"
                                    value={String(formData.cost_breakdown)}
                                    error={errors.cost_breakdown?.message || ''}
                                    customDisplay={
                                        <JsonDisplay
                                            data={formData.cost_breakdown}

                                        />
                                    }

                                >
                                    <JsonInput
                                        defaultValue={formData.cost_breakdown}
                                        onChange={(e) => {
                                            try {
                                                const parsed = JSON.parse(e.target.value);
                                                updateFormData({ cost_breakdown: parsed });
                                            } catch {
                                                // Invalid JSON, keep string value temporarily
                                            }
                                        }}
                                        placeholder={`e.g. {\n  "hardware": {\n    "servers": 50000,\n    "storage": 25000\n  },\n  "software": {\n    "licenses": 15000,\n    "maintenance": 5000\n  }\n}`}
                                        description="Enter detailed cost breakdown as nested JSON"
                                        rows={10}
                                        className="text-xs"

                                    />
                                </FormPreviewField>
                                <div className="flex flex-1 items-center space-x-2 py-2 justify-center">
                                    <Button variant="outline" type="button" className="flex" disabled={isLoadingAutoFill} onClick={onAutofill}>
                                        {isLoadingAutoFill ? (
                                            <><Loader2 className="h-4 w-4 animate-spin" /><span>Generating...</span></>
                                        ) : (
                                            <>
                                                <Sparkle className="h-4 w-4" />
                                                Smart Autofill
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </FormPreview>
                        </div>

                        <div className="flex items-center justify-end space-x-2 pt-3 border-t border-gray-200">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setShowForm(false)}
                                className="h-8 px-3 text-xs"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 text-xs">
                                Submit Proposal
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
import { useAdvancedAutoFill } from '@/app/capex-proposal/useAdvancedAutoFill.hook';
import { useMutateCreateCapex } from '@/shared/fetch/capex/useMutateCreateCapex';
import { AopProject } from '@/types/aop';
import { CreateCapexRequest, CreateCapexResponse } from '@/types/capex';
import { Attachment, Attachments, Button, Card, filterEmptyStrings, FormPreview, FormPreviewField, Input, JSONDisplay, Select, SelectOption, Textarea } from "@synteraiq/design-system";
import { Check, Loader2, Pencil, Sparkle } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";


interface FormCreateProposalProps {
    aopProjects: AopProject[];
    setShowForm: (show: boolean) => void;
    refetchProposals: () => void
}

export interface CreateCapexFormData extends CreateCapexRequest {
    autofill_context?: string;
}

export const FormCreateProposal = ({ aopProjects, setShowForm, refetchProposals }: FormCreateProposalProps) => {

    const [isLoadingAOP, setIsLoading] = useState(false);
    const initialValues: CreateCapexFormData = {
        name: '',
        proposal_number: '',
        budget_requested: 0,
        description: '',
        aop_project_id: '',
        category: 'unbudgeted',  // Default to unbudgeted
        justification: '',
        payback_roi: '',
        cost_breakdown: {},
        attachments: [],
        autofill_context: ''
    }

    const [formData, setFormData] = useState<CreateCapexFormData>(initialValues);
    const [attachments, setAttachments] = useState<Attachment[]>([])
    const mutationRequest = useMutateCreateCapex()

    const updateFormData = (data: Partial<CreateCapexFormData>) => {
        setFormData(prev => ({ ...prev, ...data }));
    };

    const resetFormData = () => {
        setFormData(initialValues);
    }


    const { handleSmartAutoFill, isLoadingAutoFill } = useAdvancedAutoFill(formData, attachments, updateFormData);

    const [isEditing, setIsEditing] = useState(false);
    const [hasGenerated, setHasGenerated] = useState(false);

    const aopProjectOptions: SelectOption[] = useMemo(() => {
        if (isLoadingAOP) {
            return [];
        }

        if (aopProjects.length === 0) {
            return [{ value: '', label: 'No AOP projects available', disabled: true }];
        }

        return aopProjects.map(project => ({
            value: project.id,
            label: `${project.name} - ${project.project_no}`
        }));
    }, [isLoadingAOP, aopProjects]);


    // Handle AOP project selection
    const handleAOPProjectChange = (aopProjectId: string) => {
        if (!aopProjectId) {
            // Reset form if no AOP project selected
            setFormData(prev => ({
                ...prev,
                aop_project_id: '',
                name: '',
                budget_requested: 0
            }));
            return;
        }

        // Find the selected AOP project
        const selectedProject = aopProjects.find(project => project.id === aopProjectId);
        if (selectedProject) {
            setFormData(prev => ({
                ...prev,
                aop_project_id: aopProjectId,
                name: selectedProject.name,
                budget_requested: selectedProject.total_budget,
            }));
        }
    };

    // Handle category change
    const handleCategoryChange = (category: 'budgeted' | 'unbudgeted') => {
        setFormData(prev => ({
            ...prev,
            category,
            // Clear AOP project if switching to unbudgeted
            aop_project_id: category === 'unbudgeted' ? '' : prev.aop_project_id,
            // Clear project name if switching to unbudgeted
            name: category === 'unbudgeted' ? '' : prev.name
        }));
    };



    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            setIsLoading(true);

            // Get authentication token and submit proposal


            // Maps the formData to the capexPayload
            const { autofill_context, ...rest } = formData
            let capexPayload: CreateCapexRequest = rest


            // filter out empty strings
            // TODO: change this to react hook form with zod
            capexPayload = filterEmptyStrings(capexPayload) as CreateCapexRequest

            // map the attachment files
            capexPayload.attachments = attachments.map(attachment => attachment.file)

            // this will throw if response is not ok
            const responseData: CreateCapexResponse = await mutationRequest.mutateAsync(capexPayload)

            if (responseData.success) {
                resetFormData()
                setShowForm(false);
                toast.success('Proposal submitted successfully!');
                // Refresh proposals list
                refetchProposals();
            } else {
                console.log('response success false', responseData)
                throw new Error();
            }

        } catch (error: any) {
            toast.error(`Failed to create proposal`);
            console.error('Error creating CapEx request:', JSON.stringify(error, null, 2));
        }
    };

    const toggleIsEditing = () => {
        setIsEditing(!isEditing);
    }

    const onAutofill = () => {
        if (attachments?.length) {
            toast.error("Please upload files to generate a smart autofill");
            return;
        }

        toast.info("This may take a couple of seconds...");
        handleSmartAutoFill();
        setHasGenerated(true);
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
                    <form onSubmit={handleSubmit} className="space-y-4">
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
                                    <Select
                                        value={formData.aop_project_id || ''}
                                        onValueChange={handleAOPProjectChange}
                                        options={aopProjectOptions}
                                        placeholder={isLoadingAOP ? "Loading AOP projects..." : "Select AOP Project"}
                                        size="sm"
                                        disabled={isLoadingAOP}
                                    />
                                ) : (
                                    <Input
                                        value={formData.name}
                                        onChange={(e) => updateFormData({ name: e.target.value })}
                                        placeholder="Enter proposal name"
                                        required
                                        className="h-8 text-xs"
                                    />
                                )}
                            </div>

                            {/* Budget Available - Show when Budgeted is selected */}
                            {formData.category === 'budgeted' && formData.aop_project_id && (
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Budget Available
                                    </label>
                                    <Input
                                        type="text"
                                        value={(() => {
                                            const selectedProject = aopProjects.find(p => p.id === formData.aop_project_id);
                                            return selectedProject ? `$${selectedProject.total_budget.toLocaleString()}` : '';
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
                                <Input
                                    type="text"
                                    value={formData.budget_requested === 0 ? '' : formData.budget_requested.toString()}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        const cleanValue = value.replace(/[^0-9.,]/g, '');
                                        const numValue = cleanValue === '' ? 0 : parseFloat(cleanValue.replace(/,/g, ''));
                                        updateFormData({ budget_requested: isNaN(numValue) ? 0 : numValue });
                                    }}
                                    placeholder="Enter budget amount (e.g., 100000)"
                                    required
                                    className="h-8 text-xs"
                                />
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

                                >
                                    <Input
                                        type="number"
                                        value={formData.proposal_number ? formData.proposal_number.toString() : ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (value === '') {
                                                updateFormData({ proposal_number: undefined });
                                            } else {
                                                const numValue = parseFloat(value);
                                                updateFormData({ proposal_number: isNaN(numValue) ? undefined : numValue.toString() });
                                            }
                                        }}
                                        placeholder="e.g., 23"
                                        className="h-8 text-xs"
                                    />
                                </FormPreviewField>
                                <FormPreviewField
                                    name="Expected ROI (%)"
                                    value={formData.payback_roi?.toString() || ''}

                                >
                                    <Input
                                        type="number"
                                        value={formData.payback_roi ? formData.payback_roi.toString() : ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (value === '') {
                                                updateFormData({ payback_roi: '' });
                                            } else {
                                                const numValue = parseFloat(value);
                                                updateFormData({ payback_roi: isNaN(numValue) ? '' : numValue.toString() });
                                            }
                                        }}
                                        placeholder="e.g., 15"
                                        className="h-8 text-xs"
                                    />
                                </FormPreviewField>
                                <FormPreviewField
                                    name="Description *"
                                    value={formData.description}

                                >
                                    <Textarea
                                        value={formData.description}
                                        onChange={(e) => updateFormData({ description: e.target.value })}
                                        placeholder="Describe the proposal in detail"
                                        rows={3}
                                        required
                                        className="text-xs"
                                    />

                                </FormPreviewField>
                                <FormPreviewField
                                    name="Justification *"
                                    value={formData.justification}
                                >
                                    <Textarea
                                        value={formData.justification}
                                        onChange={(e) => updateFormData({ justification: e.target.value })}
                                        placeholder="Explain the business case and benefits"
                                        rows={4}
                                        required
                                        className="text-xs"
                                    />

                                </FormPreviewField>
                                <FormPreviewField
                                    name="Cost Details *"
                                    value={formData.cost_breakdown?.toString() || ''}
                                    customDisplay={
                                        <JSONDisplay
                                            data={formData.cost_breakdown || 'No cost details provided'}

                                        />
                                    }

                                >
                                    <Textarea
                                        value={formData.cost_breakdown?.toString()}
                                        onChange={(e) => updateFormData({ cost_breakdown: e.target.value as any })}
                                        placeholder="Enter detailed cost breakdown"
                                        rows={4}
                                        className="text-xs"
                                    />
                                    <div className="text-xs text-gray-500 mb-2">
                                        You can enter plain text or JSON.
                                    </div>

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
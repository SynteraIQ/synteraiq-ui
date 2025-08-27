import { AutofillResult, useHandleSmartAutoFill } from '@/src/features/proposals/hooks/useHandleSmartAutoFill.hook';
import { useFetchAOPProjects } from '@/src/features/aop/api/useFetchAOPProjects';
import { proposalFormSchema, ProposalFormValues } from "@/src/features/proposals/model/zod-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Attachment, AutofillFieldGroup, Button, Card, CardContent, Description, filterEmptyStrings, formatCurrency, Input, Select, SelectOption, Textarea } from "@synteraiq/design-system";
import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Sparkles, Loader2, FileUp, X, FileText } from "lucide-react";
import { CreateAndSubmitCapexRequest, useMutateCreateAndSubmitCapex } from '../api/useMutateCreateAndSubmitProposal';
import { AutofillCapexResponse } from '@/types/capex/autofill-capex';

export const FormProposal = ({
    onSuccessSubmit,
    onErrorSubmit,
}: {
    onSuccessSubmit?: () => void;
    onErrorSubmit?: (error: Error) => void;
}) => {

    // Fetch AOP projects - can be conditionally enabled if needed
    const { data: aopResponse, isLoading: isLoadingAOP, refetch: refetchAOP } = useFetchAOPProjects()
    const aopProjects = aopResponse || []
    const [isLoading, setIsLoading] = useState(false)
    const [isAutofilling, setIsAutofilling] = useState(false)
    const [autofillFieldData, setAutofillFieldData] = useState<Record<string, { value: string | number; confidence: number }>>({})
    const proposalDetailsRef = useRef<HTMLDivElement>(null)
    const initialValues: ProposalFormValues = {
        name: '',
        proposal_no: '',  // Changed from proposal_number
        amount: 0,
        description: '',
        aop_project_id: '',
        category: 'unbudgeted',  // Default to unbudgeted
        justification: '',
        payback_roi: '',
        cost_breakdown: '',
        attachments: [],
        autofill_context: ''
    }

    // Initialize React Hook Form
    const {
        handleSubmit: handleFormSubmit,
        watch,
        setValue,
        reset,
        formState: { errors, dirtyFields },
        trigger
    } = useForm<ProposalFormValues>({
        resolver: zodResolver(proposalFormSchema),
        defaultValues: initialValues
    });

    const formData = watch();
    const [attachments, setAttachments] = useState<Attachment[]>([])
    const mutationRequest = useMutateCreateAndSubmitCapex()
    const [isDragging, setIsDragging] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Updated updateFormData to work with React Hook Form
    const updateFormData = (data: Partial<ProposalFormValues>) => {
        Object.keys(data).forEach((key) => {
            setValue(key as keyof ProposalFormValues, data[key as keyof ProposalFormValues], {
                shouldDirty: true,
            });
        });
    };

    const resetFormData = () => {
        reset(initialValues);
    }


    const buildConfidenceData = (data: AutofillCapexResponse): Record<string, { value: string | number; confidence: number }> | undefined => {
        if (!data) {
            return undefined;
        }

        const confidenceData: Record<string, { value: string | number; confidence: number }> = {};

        // Map autofill fields to form fields
        const keyMap: Record<string, string> = {
            project_name: 'name',
            proposal_number: 'proposal_no',
            estimated_cost: 'amount',
            description: 'description',
            justification: 'justification',
            payback_roi: 'payback_roi',
            cost_breakdown: 'cost_breakdown',

        };


        // Build confidence data based on the autofill result
        Object.entries(data).forEach(([key, value]) => {
            if (keyMap[key] && !!value) {
                confidenceData[keyMap[key]] = {
                    value: value,
                    confidence: data.confidence_scores[key]
                };
            }
        });

        return confidenceData;
    }


    const handleAutofillResponse = (result: AutofillResult) => {
        setIsAutofilling(false);  // Reset autofilling state

        if (!result.success || !result.data) {
            toast.error("error" in result ? result.error : "Failed to extract information from documents");
            return;
        }

        const confidenceData = buildConfidenceData(result.data);

        setAutofillFieldData(confidenceData || {});

        toast.success(`Form auto-filled successfully`, { description: `${Math.round(result.data.overall_confidence)}% confidence` });
    };

    // Handle autofill field actions (accept, retry, reject)
    const handleAutofillAction = (fieldKey: string, action: 'accept' | 'retry' | 'reject') => {
        if (action === 'accept') {
            // Apply the autofill value to the form
            const fieldData = autofillFieldData[fieldKey];
            if (fieldData) {
                updateFormData({ [fieldKey]: fieldData.value });

                // Remove from autofill suggestions after accepting
                const newFieldData = { ...autofillFieldData };
                delete newFieldData[fieldKey];
                setAutofillFieldData(newFieldData);

                toast.success(`Applied ${fieldKey.replace(/_/g, ' ')} suggestion`);
            }
        } else if (action === 'retry') {
            // Re-run autofill for this specific field
            toast.info(`Retrying autofill for ${fieldKey.replace(/_/g, ' ')}...`);
            // You could implement field-specific retry logic here
            handleSmartAutoFill();
        } else if (action === 'reject') {
            // Remove the suggestion without applying
            const newFieldData = { ...autofillFieldData };
            delete newFieldData[fieldKey];
            setAutofillFieldData(newFieldData);
            toast.info(`Dismissed ${fieldKey.replace(/_/g, ' ')} suggestion`);
        }
    };

    const { handleSmartAutoFill } = useHandleSmartAutoFill(
        attachments,
        formData.autofill_context || '',
        formData.aop_project_id ? 'budgeted' : 'unbudgeted',
        formData.aop_project_id,
        undefined, // category for API (different from proposal type)
        undefined, // priority
        handleAutofillResponse
    );


    const aopProjectOptions: SelectOption[] = useMemo(() => {
        console.log('Computing AOP options - Loading:', isLoadingAOP, 'Projects:', aopProjects.length);

        if (isLoadingAOP || aopProjects.length === 0) {
            return [];
        }

        console.log('Available AOP Projects:', aopProjects);

        return aopProjects.map(project => {
            // Use total_budget (computed from years) or fall back to total_budget
            const totalBudget = project.total_budget || project.total_budget || 0;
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
                amount: 0
            });
            return;
        }

        // Find the selected AOP project
        const selectedProject = aopProjects.find(project => project.id === aopProjectId);
        if (selectedProject) {
            // When an AOP project is selected:
            // 1. Set the project ID
            // 2. Use the project name as the proposal name
            // 3. Pre-fill amount with the AOP project's total (total_budget or total_budget)
            const aopBudget = selectedProject.total_budget || selectedProject.total_budget || 0;
            console.log('Selected AOP Project:', selectedProject);
            console.log('AOP Total Budget (from total_budget or total_budget):', aopBudget);

            updateFormData({
                aop_project_id: aopProjectId,
                name: selectedProject.name,
                amount: Number(aopBudget),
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

        // Trigger AOP fetch when switching to budgeted
        if (category === 'budgeted' && aopProjects.length === 0) {
            console.log('Triggering AOP projects fetch for budgeted category');
            refetchAOP();
        }
    };



    const handleSubmit = async (data: ProposalFormValues) => {
        try {
            setIsLoading(true);


            // Maps the formData to the capexPayload
            const { autofill_context, attachments, ...rest } = data  // Remove attachments from payload
            let capexPayload: CreateAndSubmitCapexRequest = rest

            // Set submit_immediately based on status
            capexPayload['submit_immediately'] = capexPayload['status'] === 'draft' ? false : true

            // filter out empty strings
            capexPayload = filterEmptyStrings(capexPayload) as CreateAndSubmitCapexRequest

            // this will throw if response is not ok
            await mutationRequest.mutateAsync(capexPayload)

            resetFormData()

            if (onSuccessSubmit) {
                onSuccessSubmit()
            } else {
                toast.success('Proposal submitted successfully!');
            }

        } catch (error: any) {
            console.error('Error creating CapEx request:', error);
            const message = error?.message || 'Failed to create proposal';
            if (onErrorSubmit) {
                onErrorSubmit(error)
            } else {
                toast.error(message);
            }
            console.error('Error creating CapEx request:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveAsDraft = async () => {
        // Only validate dirty fields for drafts
        console.log('dirtyFields', dirtyFields)
        const dirtyFieldKeys = Object.keys(dirtyFields);

        // If no fields are dirty, just save as is
        if (dirtyFieldKeys.length === 0) {
            toast.warning('No changes to save');
            return;
        }

        // Trigger validation only for dirty fields
        const isValid = await trigger(dirtyFieldKeys as any, { shouldFocus: true });

        if (!isValid) {

            toast.error('Please fix validation errors in modified fields');
            return
        }

        // Get only the dirty fields data
        const draftData = dirtyFieldKeys.reduce((acc: any, key: any) => {
            acc[key] = formData[key as keyof ProposalFormValues];
            return acc;
        }, {} as Partial<ProposalFormValues>);

        // Include required fields for API even if not dirty
        const finalDraftData = {
            ...draftData,
            name: formData.name || '',
            amount: formData.amount || 0,
            description: formData.description || '',
            justification: formData.justification || '',
            cost_breakdown: formData.cost_breakdown || '',
            status: 'draft'
        } as ProposalFormValues;

        await handleSubmit(finalDraftData);

    };

    const startAutoFill = () => {
        setIsAutofilling(true);
        
        if (attachments.length > 0) {
            toast.info("Extracting information from uploaded documents...");
        } else if (formData.autofill_context?.trim()) {
            toast.info("Generating suggestions based on provided context...");
        } else {
            toast.info("Generating smart suggestions...");
        }

        handleSmartAutoFill();

        // Scroll to proposal details section with smooth animation
        setTimeout(() => {
            proposalDetailsRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 500);
    }

    // Removed automatic autofill on attachment upload
    // User must explicitly click the Smart Autofill button

    return (
        <Card className="p-4">
            <CardContent>
                <form onSubmit={handleFormSubmit((data) => handleSubmit(data))} className="space-y-4">
                    {/* Smart Document Upload - AOP Style */}
                    <Card className="mb-4 p-4">
                        <div className="flex flex-col md:flex-row gap-3">
                            {/* File Drop Zone - AOP Style */}
                            <div className="md:w-2/5">
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={(e) => {
                                        e.preventDefault();
                                        setIsDragging(false);
                                    }}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setIsDragging(false);
                                        
                                        const files = Array.from(e.dataTransfer.files || []);
                                        if (files.length > 0) {
                                            const fileData = files.map((file: File) => ({
                                                name: file.name,
                                                size: file.size,
                                                type: file.type,
                                                lastModified: file.lastModified,
                                                file: file
                                            }));
                                            setAttachments(fileData);
                                        }
                                    }}
                                    className={`relative border-2 border-dashed rounded-lg transition-all ${
                                        isDragging 
                                            ? 'border-primary bg-primary/5' 
                                            : attachments.length > 0
                                            ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                            : 'border-border hover:border-muted-foreground'
                                    }`}
                                >
                                    {attachments.length > 0 ? (
                                        <div className="p-3 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-5 w-5 text-green-600" />
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        {attachments.length} file{attachments.length > 1 ? 's' : ''} selected
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {attachments[0].name}
                                                        {attachments.length > 1 && ` +${attachments.length - 1} more`}
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setAttachments([])}
                                                className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
                                            >
                                                <X className="h-4 w-4 text-red-600" />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="block p-4 cursor-pointer">
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                multiple
                                                accept=".pdf,.doc,.docx,.xlsx,.xls,.jpg,.jpeg,.png"
                                                onChange={(e) => {
                                                    const files = Array.from(e.target.files || []);
                                                    if (files.length > 0) {
                                                        const fileData = files.map((file: File) => ({
                                                            name: file.name,
                                                            size: file.size,
                                                            type: file.type,
                                                            lastModified: file.lastModified,
                                                            file: file
                                                        }));
                                                        setAttachments(fileData);
                                                    }
                                                }}
                                                className="hidden"
                                            />
                                            <div className="flex items-center justify-center gap-3">
                                                <FileUp className="h-6 w-6 text-muted-foreground" />
                                                <div className="text-left">
                                                    <p className="text-sm font-medium">
                                                        Drop files or click to browse
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        PDF, DOC, XLSX, JPG, PNG (max 25MB)
                                                    </p>
                                                </div>
                                            </div>
                                        </label>
                                    )}
                                </div>
                            </div>

                            {/* Context & Autofill Button */}
                            <div className="flex md:flex-col gap-2 flex-1">
                                <Textarea
                                    value={formData.autofill_context || ''}
                                    onChange={(e) => updateFormData({ autofill_context: e.target.value })}
                                    placeholder="Provide additional context to help extract relevant information from documents (optional)"
                                    className="flex-1 text-xs resize-none"
                                />
                                
                                <Button
                                    type="button"
                                    onClick={startAutoFill}
                                    disabled={isLoading || isAutofilling}
                                    variant="default"
                                    size="sm"
                                    className="w-fit bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500"
                                >
                                    {isAutofilling ? (
                                        <>
                                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                            Extracting...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="h-3 w-3 mr-1" />
                                            Smart Autofill
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </Card>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Category - Budgeted/Unbudgeted */}
                        <div>
                            <label className="block text-xs font-medium text-foreground mb-1">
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
                            {formData.category === 'budgeted' ? (
                                <>
                                    <label className="block text-xs font-medium text-foreground mb-1">
                                        Proposal Name*
                                    </label>
                                    <Select
                                        value={formData.aop_project_id || ''}
                                        onValueChange={handleAOPProjectChange}
                                        options={aopProjectOptions}
                                        placeholder={isLoadingAOP ? "Loading AOP projects..." : "Select AOP Project"}
                                        size="sm"
                                        disabled={isLoadingAOP}
                                    />
                                </>
                            ) : (
                                <div className="-mt-2">
                                    <AutofillFieldGroup
                                        fieldKey="name"
                                        label="Proposal Name *"
                                        autofillSuggestion={autofillFieldData.name ? {
                                            value: autofillFieldData.name.value,
                                            confidence: autofillFieldData.name.confidence,
                                            actionCallback: handleAutofillAction
                                        } : undefined}
                                    >
                                        <Input
                                            value={formData.name}
                                            onChange={(e) => updateFormData({ name: e.target.value })}
                                            placeholder="Enter proposal name"
                                            required
                                            className="h-8 text-xs px-2"
                                        />
                                        {errors.name && (
                                            <Description error>{errors.name.message}</Description>
                                        )}
                                    </AutofillFieldGroup>
                                </div>
                            )}
                        </div>

                        {/* Budget Available - Show when Budgeted is selected */}
                        <div>
                            <label className="block text-xs font-medium text-foreground mb-1">
                                Budget Available (from AOP)
                            </label>
                            <Input
                                type="text"
                                value={(() => {
                                    const selectedProject = aopProjects.find(p => p.id === formData.aop_project_id);
                                    if (selectedProject) {
                                        // Use total_budget (computed from years) or fall back to total_budget
                                        const budget = selectedProject.total_budget || selectedProject.total_budget || 0;
                                        return formatCurrency(budget);
                                    }
                                    return '';
                                })()}
                                readOnly
                                className="h-7 text-xs px-2 py-1 bg-muted"
                            />
                        </div>

                        {/* Budget Requested */}
                        <div>
                            <label className="block text-xs font-medium text-foreground mb-1">
                                Budget Requested (in Lacs)*
                                <span className="text-muted-foreground text-xs ml-1">(1 Lac = ₹1,00,000)</span>
                            </label>
                            <Input
                                type="number"
                                step="0.01"
                                min="0.01"
                                placeholder="Enter amount in Lacs (e.g., 50 for ₹50,00,000)"
                                value={formData.amount || ''}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    // Parse the value as a float
                                    const numValue = value === '' ? 0 : parseFloat(value);
                                    // Update with the numeric value
                                    updateFormData({ amount: numValue });
                                }}
                                onBlur={(e) => {
                                    // Format on blur if needed
                                    const value = e.target.value;
                                    const numValue = value === '' ? 0 : parseFloat(value);
                                    if (!isNaN(numValue) && numValue > 0) {
                                        updateFormData({ amount: Math.round(numValue * 100) / 100 });
                                    }
                                }}
                                required
                                className="h-7 text-xs px-2 py-1"
                            />
                            {errors.amount && (
                                <Description error>{errors.amount.message}</Description>
                            )}
                        </div>


                    </div>


                    <div ref={proposalDetailsRef} className='grid grid-cols-1 md:grid-cols-2 gap-4'>

                        <AutofillFieldGroup
                            fieldKey="proposal_no"
                            label="Proposal Number"
                            autofillSuggestion={autofillFieldData.proposal_no ? {
                                value: autofillFieldData.proposal_no.value,
                                confidence: autofillFieldData.proposal_no.confidence,
                                actionCallback: handleAutofillAction
                            } : undefined}
                        >
                            <Input
                                type="text"
                                value={formData.proposal_no || ''}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    updateFormData({ proposal_no: value || undefined });
                                }}
                                placeholder="Leave blank for auto-generation"
                                className="h-7 text-xs px-2 py-1"
                            />
                        </AutofillFieldGroup>

                        <AutofillFieldGroup
                            fieldKey="payback_roi"
                            label="Expected ROI (%)"
                            autofillSuggestion={autofillFieldData.payback_roi ? {
                                value: autofillFieldData.payback_roi.value,
                                confidence: autofillFieldData.payback_roi.confidence,
                                actionCallback: handleAutofillAction
                            } : undefined}
                        >
                            <Input
                                type="text"
                                value={formData.payback_roi || ''}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    updateFormData({ payback_roi: value });
                                }}
                                placeholder="e.g., 15% over 2 years"
                                className="h-7 text-xs px-2 py-1"
                            />
                            {errors.payback_roi && (
                                <Description error>{errors.payback_roi.message}</Description>
                            )}
                        </AutofillFieldGroup>

                    </div>

                    <div className='grid grid-cols-1'>
                        <AutofillFieldGroup
                            fieldKey="justification"
                            label="Business Justification *"
                            autofillSuggestion={autofillFieldData.justification ? {
                                value: autofillFieldData.justification.value,
                                confidence: autofillFieldData.justification.confidence,
                                actionCallback: handleAutofillAction
                            } : undefined}
                        >
                            <Textarea
                                value={formData.justification}
                                onChange={(e) => updateFormData({ justification: e.target.value })}
                                placeholder="Explain business need, stratefic alignment, and risk mitigation"
                                rows={2}
                                required
                                className="text-xs px-2 py-1 min-h-[50px]"
                            />
                            {errors.justification && (
                                <Description error>{errors.justification.message}</Description>
                            )}

                        </AutofillFieldGroup>
                    </div>

                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        <AutofillFieldGroup
                            fieldKey="description"
                            label="Description *"
                            autofillSuggestion={autofillFieldData.description ? {
                                value: autofillFieldData.description.value,
                                confidence: autofillFieldData.description.confidence,
                                actionCallback: handleAutofillAction
                            } : undefined}
                        >
                            <Textarea
                                value={formData.description}
                                onChange={(e) => updateFormData({ description: e.target.value })}
                                placeholder="Describe the proposal in detail"
                                rows={2}
                                required
                                className="text-xs px-2 py-1 min-h-[50px]"
                            />
                            {errors.description && (
                                <Description error>{errors.description.message}</Description>
                            )}

                        </AutofillFieldGroup>

                        <AutofillFieldGroup
                            fieldKey="cost_breakdown"
                            label="Cost Breakdown *"
                            autofillSuggestion={autofillFieldData.cost_breakdown ? {
                                value: autofillFieldData.cost_breakdown.value,
                                confidence: autofillFieldData.cost_breakdown.confidence,
                                actionCallback: handleAutofillAction
                            } : undefined}
                        >
                            <Textarea
                                value={formData.cost_breakdown}
                                onChange={(e) => updateFormData({ cost_breakdown: e.target.value })}
                                placeholder="Hardware, Software, service costs"
                                rows={2}
                                required
                                className="text-xs px-2 py-1 min-h-[50px]"
                            />
                        </AutofillFieldGroup>


                    </div>

                    <div className="flex items-center justify-end space-x-2 pt-3 border-t border-border">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isLoading}
                            size="sm"
                            className="text-xs"
                            onClick={handleSaveAsDraft}
                        >
                            Save as Draft
                        </Button>
                        <Button type="submit" disabled={isLoading} size="sm" className="text-xs">
                            Submit Proposal
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
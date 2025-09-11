import { AutofillResult, useHandleSmartAutoFill } from '@/src/features/proposals/hooks/useHandleSmartAutoFill.hook';
import { useFetchAOPProjects } from '@/src/features/projects/api/useFetchAOPProjects';
import { proposalFormSchema, ProposalFormValues } from "@/src/features/proposals/model/zod-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Attachment, AutofillFieldGroup, Button, Card, CardContent, Description, filterEmptyStrings, formatCurrency, Input, Select, SelectOption, Textarea } from "@synteraiq/design-system";
import { useMemo, useRef, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Sparkles, Loader2, FileUp, X, FileText, AlertCircle, CheckCircle2, XCircle, CheckCircle } from "lucide-react";
import { CreateAndSubmitCapexRequest, useMutateCreateAndSubmitCapex } from '../api/useMutateCreateAndSubmitProposal';
import { useMutateUpdateCapex, UpdateCapexRequest } from '../api/useMutateUpdateProposal';
import { useFetchSingleCapexProposal } from '../api/useFetchSingleCapexProposal';
import { AutofillCapexResponse } from '@/types/capex/autofill-capex';
import { AutofillFieldGroupData } from '@synteraiq/design-system/components/form/AutofillFormGroup/AutofillFieldGroup';

export const FormProposal = ({
    onSuccessSubmit,
    onErrorSubmit,
    proposalIdToEdit,
}: {
    onSuccessSubmit?: () => void;
    onErrorSubmit?: (error: Error) => void;
    proposalIdToEdit?: string;
}) => {

    // Determine if we're in edit mode
    const isEditMode = !!proposalIdToEdit;

    // Fetch existing proposal data if in edit mode
    const { data: existingProposal, isLoading: isLoadingProposal } = useFetchSingleCapexProposal({
        id: proposalIdToEdit || '',
        enabled: isEditMode
    });

    // Fetch AOP projects - can be conditionally enabled if needed
    const { data: aopResponse, isLoading: isLoadingAOP, refetch: refetchAOP } = useFetchAOPProjects()
    const aopProjects = aopResponse || []
    const [isLoading, setIsLoading] = useState(false)
    const [isAutofilling, setIsAutofilling] = useState(false)
    const [autofillFieldData, setAutofillFieldData] = useState<Record<string, AutofillFieldGroupData>>({})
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
        autofill_context: '',
        files: []
    }

    // Initialize React Hook Form
    const {
        handleSubmit: handleFormSubmit,
        watch,
        setValue,
        reset,
        formState: { errors },
        trigger
    } = useForm<ProposalFormValues>({
        resolver: zodResolver(proposalFormSchema),
        defaultValues: initialValues
    });

    const formData = watch();
    const [attachments, setAttachments] = useState<Attachment[]>([])
    const createMutation = useMutateCreateAndSubmitCapex()
    const updateMutation = useMutateUpdateCapex(proposalIdToEdit || '')
    const [isDragging, setIsDragging] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [submitError, setSubmitError] = useState<string | null>(null)

    // Updated updateFormData to work with React Hook Form
    const updateFormData = (data: Partial<ProposalFormValues>) => {
        Object.keys(data).forEach((key) => {
            setValue(key as keyof ProposalFormValues, data[key as keyof ProposalFormValues], {
                shouldDirty: true,
            });
        });
    };

    // File upload constraints
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB per file
    const MAX_TOTAL_SIZE = 50 * 1024 * 1024; // 50MB total
    const MAX_FILES = 10; // Maximum number of files

    // Helper function to handle file uploads (supports multiple files)
    const handleFileUpload = (newFiles: File[]) => {
        if (newFiles.length === 0) return;

        // Batch processing - collect all validation results first
        const results = {
            valid: [] as File[],
            duplicates: [] as File[],
            tooLarge: [] as File[],
            exceedsLimit: false,
            exceedsTotalSize: false
        };

        // Calculate current total size
        const currentTotalSize = attachments.reduce((sum, att) => sum + att.size, 0);
        let newTotalSize = currentTotalSize;

        // Check if we're exceeding max file count
        if (attachments.length + newFiles.length > MAX_FILES) {
            results.exceedsLimit = true;
            // Only take files up to the limit
            newFiles = newFiles.slice(0, MAX_FILES - attachments.length);
        }

        // Process all files in a single pass
        newFiles.forEach((file: File) => {
            // Check file size
            if (file.size > MAX_FILE_SIZE) {
                results.tooLarge.push(file);
                return;
            }

            // Check if total size would exceed limit
            if (newTotalSize + file.size > MAX_TOTAL_SIZE) {
                results.exceedsTotalSize = true;
                return;
            }

            // Check for duplicates (by name and size)
            const isDuplicate = attachments.some(
                (attachment) => 
                    attachment.name === file.name && 
                    attachment.size === file.size
            );
            
            if (isDuplicate) {
                results.duplicates.push(file);
            } else {
                results.valid.push(file);
                newTotalSize += file.size;
            }
        });

        // Batch state update - single update for all valid files
        if (results.valid.length > 0) {
            const newFileData = results.valid.map((file: File) => ({
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified,
                file: file
            }));
            
            // Single state update for better performance
            setAttachments(prev => {
                const updated = [...prev, ...newFileData];
                // Also update form data with all files
                const allFiles = updated.map(att => att.file);
                updateFormData({ files: allFiles });
                return updated;
            });
        }

        // Generate summary notification
        const notifications = [];
        
        if (results.valid.length > 0) {
            notifications.push(`${results.valid.length} file${results.valid.length > 1 ? 's' : ''} added`);
        }
        
        if (results.duplicates.length > 0) {
            notifications.push(`${results.duplicates.length} duplicate${results.duplicates.length > 1 ? 's' : ''} skipped`);
        }
        
        if (results.tooLarge.length > 0) {
            const fileNames = results.tooLarge.length <= 2 
                ? results.tooLarge.map(f => f.name).join(', ')
                : `${results.tooLarge[0].name} and ${results.tooLarge.length - 1} other${results.tooLarge.length > 2 ? 's' : ''}`;
            toast.error(`File${results.tooLarge.length > 1 ? 's' : ''} too large (max 10MB): ${fileNames}`, { duration: 4000 });
        }
        
        if (results.exceedsLimit) {
            toast.warning(`Maximum ${MAX_FILES} files allowed. Some files were not added.`, { duration: 4000 });
        }
        
        if (results.exceedsTotalSize) {
            toast.error(`Total size exceeds 50MB limit. Some files were not added.`, { duration: 4000 });
        }

        // Show summary notification if files were processed
        if (notifications.length > 0 && !results.tooLarge.length && !results.exceedsLimit && !results.exceedsTotalSize) {
            const message = notifications.join(', ');
            if (results.valid.length > 0) {
                toast.success(message, { duration: 3000 });
            } else if (results.duplicates.length > 0) {
                toast.info(message, { duration: 3000 });
            }
        }
    };

    // Helper function to remove a specific file
    const handleRemoveFile = (index: number) => {
        const updatedAttachments = attachments.filter((_, i) => i !== index);
        setAttachments(updatedAttachments);
        
        // Update form data with remaining files
        const remainingFiles = updatedAttachments.map(att => att.file);
        updateFormData({ files: remainingFiles });
    };

    const resetFormData = () => {
        reset(initialValues);
    }

    // Effect to populate form with existing proposal data when in edit mode
    useEffect(() => {
        console.log('existingProposal', existingProposal)
        if (isEditMode && existingProposal) {
            // Map the existing proposal data to form values
            const mappedData: ProposalFormValues = {
                name: existingProposal.name || '',
                proposal_no: existingProposal.proposal_no || '',
                amount: typeof existingProposal.amount === 'number' ? existingProposal.amount : parseFloat(existingProposal.amount || existingProposal.total_cost || existingProposal.budget_requested || '0'),
                description: '', // This field might not exist in the Proposal type, we'll need to check
                aop_project_id: existingProposal.aop_project_id || '',
                category: existingProposal.is_budgeted ? 'budgeted' : 'unbudgeted',
                justification: existingProposal.justification || '',
                payback_roi: existingProposal.payback_roi || '',
                cost_breakdown: existingProposal.cost_breakdown ? JSON.stringify(existingProposal.cost_breakdown) : '',
                attachments: [],
                autofill_context: '',
                files: []
            };

            // Reset form with existing data
            reset(mappedData);

            // If it's a budgeted proposal and we don't have AOP projects yet, fetch them
            if (existingProposal.is_budgeted && aopProjects.length === 0) {
                refetchAOP();
            }
        }
    }, [isEditMode, existingProposal, reset, refetchAOP, aopProjects.length]);


    const buildConfidenceData = (data: AutofillCapexResponse): Record<string, AutofillFieldGroupData> | undefined => {
        if (!data) {
            return undefined;
        }

        const confidenceData: Record<string, AutofillFieldGroupData> = {};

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
            // Check if it's a timeout error
            const errorMessage = "error" in result ? result.error : "Failed to extract information from documents";
            
            if (errorMessage.includes('timeout') || errorMessage.includes('Timeout')) {
                toast.error("Processing took too long", {
                    description: attachments.length > 3 
                        ? "Try uploading fewer files or smaller documents" 
                        : "Please try again or contact support if the issue persists",
                    duration: 6000
                });
            } else {
                toast.error(errorMessage);
            }
            return;
        }

        const confidenceData = buildConfidenceData(result.data);


        setAutofillFieldData({ ...autofillFieldData, ...confidenceData });

        toast.success(`Form auto-filled successfully`, { description: `${Math.round(result.data.overall_confidence)}% confidence` });
    };

    // Handle autofill field actions (accept, retry, reject)
    const handleAutofillAction = async (fieldKey: string, action: 'accept' | 'retry' | 'reject') => {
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
            return
        }

        if (action === 'retry') {
            // Re-run autofill for this specific field
            toast.info(`Retrying autofill for ${fieldKey.replace(/_/g, ' ')}...`);

            setAutofillFieldData({ ...autofillFieldData, [fieldKey]: { ...autofillFieldData[fieldKey], generating: true } });
            setIsAutofilling(true);
            await handleSmartAutoFill(fieldKey);
            setIsAutofilling(false);
            return
        }

        if (action === 'reject') {
            // Remove the suggestion without applying
            const newFieldData = { ...autofillFieldData };
            delete newFieldData[fieldKey];
            setAutofillFieldData(newFieldData);
            toast.info(`Dismissed ${fieldKey.replace(/_/g, ' ')} suggestion`);
        }
    };

    // Accept all autofill suggestions
    const handleAcceptAll = () => {
        const fieldsToUpdate: any = {};
        const fieldKeys = Object.keys(autofillFieldData);
        
        if (fieldKeys.length === 0) {
            toast.info('No suggestions to accept');
            return;
        }
        
        // Collect all field values to update
        fieldKeys.forEach(fieldKey => {
            const fieldData = autofillFieldData[fieldKey];
            if (fieldData) {
                fieldsToUpdate[fieldKey] = fieldData.value;
            }
        });
        
        // Apply all values at once
        updateFormData(fieldsToUpdate);
        
        // Clear all autofill suggestions
        setAutofillFieldData({});
        
        toast.success(`Accepted ${fieldKeys.length} suggestion${fieldKeys.length > 1 ? 's' : ''}`);
    };

    // Reject all autofill suggestions
    const handleRejectAll = () => {
        const fieldCount = Object.keys(autofillFieldData).length;
        
        if (fieldCount === 0) {
            toast.info('No suggestions to reject');
            return;
        }
        
        // Clear all autofill suggestions without applying
        setAutofillFieldData({});
        
        toast.info(`Dismissed ${fieldCount} suggestion${fieldCount > 1 ? 's' : ''}`);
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
        if (isLoadingAOP) {
            return [];
        }

        if (!aopProjects || aopProjects.length === 0) {
            return [];
        }

        return aopProjects.map(project => {
            // Use planned (computed from years) or fall back to total_budget
            const totalBudget = project.planned || project.total_budget || 0;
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
            // 3. Pre-fill amount with the AOP project's total (planned or total_budget)
            const aopBudget = selectedProject.planned || selectedProject.total_budget || 0;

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
            // Keep the name field - don't clear it when switching categories
        });

        // Trigger AOP fetch when switching to budgeted
        if (category === 'budgeted' && aopProjects.length === 0) {
            refetchAOP();
        }
    };



    const handleSubmit = async (data: ProposalFormValues) => {
        try {
            setIsLoading(true);
            setSubmitError(null); // Clear any previous errors

            // Maps the formData to the payload
            const { autofill_context, attachments, ...rest } = data  // Remove attachments from payload

            if (isEditMode) {
                // Update existing proposal
                let updatePayload: UpdateCapexRequest = {
                    ...rest,
                    description: rest.description || '' // Ensure description is always provided
                };

                // filter out empty strings
                updatePayload = filterEmptyStrings(updatePayload) as UpdateCapexRequest;

                // this will throw if response is not ok
                await updateMutation.mutateAsync(updatePayload);
            } else {
                // Create new proposal
                let capexPayload: CreateAndSubmitCapexRequest = rest;

                // Set submit_immediately based on status
                capexPayload['submit_immediately'] = capexPayload['status'] === 'draft' ? false : true;

                // filter out empty strings but preserve important fields like name
                capexPayload = filterEmptyStrings(capexPayload) as CreateAndSubmitCapexRequest;
                
                // Ensure name field is always present (even if empty) as backend may require it
                if (!('name' in capexPayload)) {
                    (capexPayload as CreateAndSubmitCapexRequest & { name: string }).name = rest.name || '';
                }

                // Add files if any attachments exist
                if (attachments && attachments.length > 0) {
                    // Convert Attachment objects to File objects
                    const files = attachments.map(attachment => attachment.file);
                    capexPayload.files = files;
                } else if (formData.files && formData.files.length > 0) {
                    // Use files from form data if available
                    capexPayload.files = formData.files;
                }

                console.log('Sending CapEx payload:', capexPayload);

                // this will throw if response is not ok
                await createMutation.mutateAsync(capexPayload);
            }

            // Only reset and close on success
            resetFormData()

            if (onSuccessSubmit) {
                onSuccessSubmit()
            } else {
                toast.success(isEditMode ? 'Proposal updated successfully!' : 'Proposal submitted successfully!');
            }

        } catch (error: any) {
            console.error('Error creating CapEx request:', error);
            
            // Extract meaningful error message from different error sources
            let errorMessage = 'An unexpected error occurred. Please try again.';
            
            // Check if it's a NetworkError from api-client
            if (error?.name === 'NetworkError') {
                if (error.isTimeout) {
                    errorMessage = 'Request timed out. Please try again.';
                } else {
                    errorMessage = error.message || 'Network error occurred.';
                }
            }
            // Check for regular Error with message (from mutation)
            else if (error?.message && typeof error.message === 'string') {
                errorMessage = error.message;
            }
            // Check for Axios-style response errors
            else if (error?.response?.data) {
                const data = error.response.data;
                errorMessage = data.detail || data.message || data.error || 'Server error occurred.';
            }
            // Check for fetch Response errors
            else if (error?.status && error?.statusText) {
                errorMessage = `${error.status}: ${error.statusText}`;
            }
            // Check for string errors
            else if (typeof error === 'string') {
                errorMessage = error;
            }
            
            // Set error in state for inline display
            setSubmitError(errorMessage);
            
            // Show error toast
            toast.error(errorMessage, {
                duration: 6000,
            });
            
            // Also call error handler if provided
            if (onErrorSubmit) {
                onErrorSubmit(error);
            }
            
            // Keep the form open with existing data so user can fix and retry
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveAsDraft = async () => {

        const isValid = await trigger()

        if (!isValid) {
            toast.error('Please fix validation before saving as draft');
            return
        }

        // Create draft data with files if attachments exist
        const draftData = {
            ...formData,
            status: 'draft'
        } as ProposalFormValues;

        // Add files if any attachments exist
        if (attachments && attachments.length > 0) {
            const files = attachments.map(attachment => attachment.file);
            (draftData as any).files = files;
        } else if (formData.files && formData.files.length > 0) {
            // Use files from form data if available
            (draftData as any).files = formData.files;
        }

        handleSubmit(draftData)


        // UNCOMENT THESE ONCE THE DRAFT LOGIC IS DONE IN THE BACKEND

        // // Only validate dirty fields for drafts
        // console.log('dirtyFields', dirtyFields)
        // const dirtyFieldKeys = Object.keys(dirtyFields);

        // // If no fields are dirty, just save as is
        // if (dirtyFieldKeys.length === 0) {
        //     toast.warning('No changes to save');
        //     return;
        // }

        // // Trigger validation only for dirty fields
        // const isValid = await trigger(dirtyFieldKeys as any, { shouldFocus: true });

        // if (!isValid) {

        //     toast.error('Please fix validation errors in modified fields');
        //     return
        // }

        // // Get only the dirty fields data
        // const draftData = dirtyFieldKeys.reduce((acc: any, key: any) => {
        //     acc[key] = formData[key as keyof ProposalFormValues];
        //     return acc;
        // }, {} as Partial<ProposalFormValues>);

        // // Include required fields for API even if not dirty
        // const finalDraftData = {
        //     ...draftData,
        //     name: formData.name || '',
        //     amount: formData.amount || 0,
        //     description: formData.description || '',
        //     justification: formData.justification || '',
        //     cost_breakdown: formData.cost_breakdown || '',
        //     status: 'draft'
        // } as ProposalFormValues;

        // await handleSubmit(finalDraftData);

    };

    const startAutoFill = () => {
        setIsAutofilling(true);

        // Show appropriate message based on file count and size
        if (attachments.length > 0) {
            const totalSizeMB = (attachments.reduce((sum, att) => sum + att.size, 0) / 1024 / 1024).toFixed(1);
            
            if (attachments.length > 3 || parseFloat(totalSizeMB) > 10) {
                toast.info(`Processing ${attachments.length} files (${totalSizeMB}MB)...`, {
                    description: 'This may take a minute. Please wait...',
                    duration: 10000
                });
            } else {
                toast.info("Extracting information from uploaded documents...");
            }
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
                    {/* Error Display Banner */}
                    {submitError && (
                        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-4">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-destructive">
                                        {submitError}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSubmitError(null)}
                                    className="text-destructive/60 hover:text-destructive"
                                    aria-label="Dismiss error"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    )}
                    
                    {/* Smart Document Upload - Compact & Responsive */}
                    <Card className="mb-3 p-3 sm:p-4 bg-muted/5">
                        <div className="flex flex-col lg:flex-row gap-3 lg:gap-4">
                            {/* File Drop Zone - Full width on mobile, 40% on desktop */}
                            <div className="w-full lg:w-2/5">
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
                                        handleFileUpload(files);
                                    }}
                                    className={`relative border-2 border-dashed rounded-lg transition-all min-h-[80px] ${isDragging
                                        ? 'border-primary bg-primary/5'
                                        : attachments.length > 0
                                            ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                            : 'border-muted-foreground/25 hover:border-muted-foreground/50 bg-background'
                                        }`}
                                >
                                    {attachments.length > 0 ? (
                                        <div className="p-2.5 sm:p-3">
                                            {/* Summary header */}
                                            <div className="flex items-center justify-between gap-2 mb-2">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                                                    <div className="flex flex-col">
                                                        <p className="text-xs sm:text-sm font-medium">
                                                            {attachments.length}/{MAX_FILES} file{attachments.length > 1 ? 's' : ''} selected
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {((attachments.reduce((sum, att) => sum + att.size, 0) / 1024 / 1024).toFixed(1))}MB / {MAX_TOTAL_SIZE / 1024 / 1024}MB used
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => fileInputRef.current?.click()}
                                                        className="px-2 py-1 text-xs text-primary hover:bg-primary/10 rounded transition-colors"
                                                        disabled={attachments.length >= MAX_FILES}
                                                    >
                                                        Add More
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setAttachments([]);
                                                            updateFormData({ files: [] });
                                                        }}
                                                        className="px-2 py-1 text-xs text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
                                                    >
                                                        Clear All
                                                    </button>
                                                </div>
                                            </div>
                                            {/* File list */}
                                            <div className="space-y-1 max-h-32 overflow-y-auto">
                                                {attachments.map((file, index) => (
                                                    <div key={index} className="flex items-center justify-between gap-2 py-1 px-2 bg-muted/30 rounded-md">
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <FileText className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                                                            <span className="text-xs truncate" title={file.name}>
                                                                {file.name}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground flex-shrink-0">
                                                                ({(file.size / 1024).toFixed(1)}KB)
                                                            </span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveFile(index)}
                                                            className="p-0.5 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors flex-shrink-0"
                                                            title="Remove file"
                                                        >
                                                            <X className="h-3 w-3 text-red-600" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                            {/* Hidden file input for adding more files */}
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                multiple
                                                accept=".pdf,.doc,.docx,.xlsx,.xls,.jpg,.jpeg,.png"
                                                onChange={(e) => {
                                                    const files = Array.from(e.target.files || []);
                                                    handleFileUpload(files);
                                                    // Reset the input value to allow selecting the same file again
                                                    e.target.value = '';
                                                }}
                                                className="hidden"
                                            />
                                        </div>
                                    ) : (
                                        <label className="block p-3 sm:p-4 cursor-pointer">
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                multiple
                                                accept=".pdf,.doc,.docx,.xlsx,.xls,.jpg,.jpeg,.png"
                                                onChange={(e) => {
                                                    const files = Array.from(e.target.files || []);
                                                    handleFileUpload(files);
                                                }}
                                                className="hidden"
                                            />
                                            <div className="flex items-center justify-center gap-2 sm:gap-3">
                                                <FileUp className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                                                <div className="text-left">
                                                    <p className="text-xs sm:text-sm font-medium">
                                                        Drop files or click to browse
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        PDF, DOC, XLSX, JPG, PNG • Max {MAX_FILE_SIZE / 1024 / 1024}MB per file
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Up to {MAX_FILES} files • {MAX_TOTAL_SIZE / 1024 / 1024}MB total
                                                    </p>
                                                </div>
                                            </div>
                                        </label>
                                    )}
                                </div>
                            </div>

                            {/* Context & Autofill Buttons - Full width on mobile, 60% on desktop */}
                            <div className="flex flex-col gap-2 flex-1">
                                <Textarea
                                    value={formData.autofill_context || ''}
                                    onChange={(e) => updateFormData({ autofill_context: e.target.value })}
                                    placeholder="Provide additional context to help extract relevant information from documents (optional)"
                                    className="flex-1 text-xs resize-none min-h-[60px] sm:min-h-[80px]"
                                    rows={3}
                                />

                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        type="button"
                                        onClick={startAutoFill}
                                        disabled={isLoading || isAutofilling}
                                        variant="default"
                                        size="sm"
                                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 flex-1 sm:flex-initial min-w-[120px]"
                                    >
                                        {isAutofilling ? (
                                            <>
                                                <Loader2 className="h-3 w-3 mr-1.5 animate-spin" />
                                                Extracting...
                                            </>
                                        ) : (
                                            <>
                                                <Sparkles className="h-3 w-3 mr-1.5" />
                                                Smart Autofill
                                            </>
                                        )}
                                    </Button>
                                    
                                    {/* Show Accept All and Reject All only when there are suggestions */}
                                    {Object.keys(autofillFieldData).length > 0 && (
                                        <>
                                            <Button
                                                type="button"
                                                onClick={handleAcceptAll}
                                                disabled={isLoading || isAutofilling}
                                                variant="outline"
                                                size="sm"
                                                className="border-green-500 text-green-600 hover:bg-green-50 dark:hover:bg-green-950 flex-1 sm:flex-initial"
                                                title="Accept all suggestions"
                                            >
                                                <CheckCircle2 className="h-3 w-3 mr-1.5" />
                                                Accept All
                                            </Button>
                                            
                                            <Button
                                                type="button"
                                                onClick={handleRejectAll}
                                                disabled={isLoading || isAutofilling}
                                                variant="outline"
                                                size="sm"
                                                className="border-red-500 text-red-600 hover:bg-red-50 dark:hover:bg-red-950 flex-1 sm:flex-initial"
                                                title="Reject all suggestions"
                                            >
                                                <XCircle className="h-3 w-3 mr-1.5" />
                                                Reject All
                                            </Button>
                                        </>
                                    )}
                                </div>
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
                                        placeholder={isLoadingAOP ? "Loading AOP projects..." : aopProjectOptions.length === 0 ? "No AOP projects available" : "Select AOP Project"}
                                        size="sm"
                                        disabled={isLoadingAOP}
                                    />
                                </>
                            ) : (
                                <div className="-mt-2">
                                    <AutofillFieldGroup
                                        fieldKey="name"
                                        label="Proposal Name *"
                                        autofillData={autofillFieldData.name}
                                        actionCallback={handleAutofillAction}
                                        disabled={isAutofilling}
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
                                        // Use planned (computed from years) or fall back to total_budget
                                        const budget = selectedProject.planned || selectedProject.total_budget || 0;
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
                            autofillData={autofillFieldData.proposal_no}
                            actionCallback={handleAutofillAction}
                            disabled={isAutofilling}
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
                            autofillData={autofillFieldData.payback_roi}
                            actionCallback={handleAutofillAction}
                            disabled={isAutofilling}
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
                            autofillData={autofillFieldData.justification}
                            actionCallback={handleAutofillAction}
                            disabled={isAutofilling}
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
                            autofillData={autofillFieldData.description}
                            actionCallback={handleAutofillAction}
                            disabled={isAutofilling}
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
                            label="Cost Breakdown"
                            autofillData={autofillFieldData.cost_breakdown}
                            actionCallback={handleAutofillAction}
                            disabled={isAutofilling}
                        >
                            <Textarea
                                value={formData.cost_breakdown}
                                onChange={(e) => updateFormData({ cost_breakdown: e.target.value })}
                                placeholder="Hardware, Software, service costs"
                                rows={2}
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
                        <Button type="submit" disabled={isLoading || isLoadingProposal} size="sm" className="text-xs">
                            {isEditMode ? 'Update Proposal' : 'Submit Proposal'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
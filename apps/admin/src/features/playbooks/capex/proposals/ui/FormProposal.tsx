import { useFetchProjects } from '@/src/features/playbooks/capex/projects/api/useFetchProjects';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { useSearchProjects } from '@/src/features/playbooks/capex/projects/api/useSearchProjects';
import { AutofillResult, useHandleSmartAutoFill } from '@/src/features/playbooks/capex/proposals/hooks/useHandleSmartAutoFill.hook';
import { proposalFormSchema, ProposalFormValues } from "@/src/features/playbooks/capex/proposals/model/zod-schemas";
import { PROPOSAL_MAX_FILE_SIZE_BYTES } from '@/src/features/playbooks/capex/proposals/model/proposal-upload-limits';
import { useSearchDepartments } from '@/src/features/platform/departments/api/useSearchDepartments';
import { useFetchUsers } from '@/src/features/platform/users/api/use-fetch-users';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { usePlaybooks } from '@/src/features/platform/playbooks/hooks/usePlaybooks';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';
import { useAmountFieldLabels } from '@/src/hooks/useAmountFieldLabels';
import { useDateFieldLabel } from '@/src/hooks/useDateFieldLabel';
import { AutofillCapexResponse } from '../model/autofill-types';
import { zodResolver } from "@hookform/resolvers/zod";
import { Attachment, AsyncSelect, AutofillFieldGroup, AutoResizeTextarea, Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, FileUpload, filterEmptyStrings, Input, Select, SelectOption, Textarea } from "@synteraiq/design-system";
import { AutofillFieldGroupData } from '@synteraiq/design-system/components/forms/form/AutofillFormGroup/AutofillFieldGroup';
import { AlertCircle, Check, Loader2, RefreshCw, Sparkles, X, XCircle } from "lucide-react";
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useFetchSingleCapexProposal } from '../api/useFetchSingleCapexProposal';
import { CreateAndSubmitCapexRequest, useMutateCreateAndSubmitCapex } from '../api/useMutateCreateAndSubmitProposal';
import { useMutateSubmitProposal } from '../api/useMutateSubmitProposal';
import { UpdateCapexRequest, useMutateUpdateCapex } from '../api/useMutateUpdateProposal';
import { useMutateCapexAutofill } from '../api/useMutateCapexAutofill';
import { BudgetShortfallAlert } from './BudgetShortfallAlert';
import { InternalCrossUtilDialog } from './InternalCrossUtilDialog/InternalCrossUtilDialog';
import { AutofillSection } from './AutofillSection';
import { useProjectBudget } from '@/src/features/playbooks/capex/projects/api/useProjectBudget';
import { formatInrCrLFromLacs } from '@/src/features/playbooks/capex/projects/utils/inrCrLFormat';
import { useCheckBudget, type BudgetCheckResult } from '../api/useCheckBudget';
import { numberToWords } from '../utils/number-to-words';

/** Parse a single numeric amount from autofill (handles "0 - 0", "0, 0", [0,0], or number). */
function parseSingleAmount(value: unknown): number | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return value;
  if (Array.isArray(value)) {
    const first = value[0];
    const n = typeof first === 'number' ? first : parseFloat(String(first).replace(/[^\d.-]/g, ''));
    return Number.isFinite(n) && n >= 0 ? n : undefined;
  }
  const s = String(value).trim();
  if (!s) return undefined;
  const firstNum = s.replace(/,/g, '').match(/[\d.]+/);
  if (!firstNum) return undefined;
  const n = parseFloat(firstNum[0]);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export const FormProposal = ({
    onSuccessSubmit,
    onErrorSubmit,
    onCancel,
    proposalIdToEdit,
    workflowError = false,
    workflowId,
    initialValues: propInitialValues,
}: {
    onSuccessSubmit?: (opts?: { draft?: boolean }) => void;
    onErrorSubmit?: (error: Error) => void;
    onCancel?: () => void;
    proposalIdToEdit?: string;
    workflowError?: boolean;
    workflowId?: string;
    initialValues?: Partial<ProposalFormValues>;
}) => {

    // Determine if we're in edit mode
    const isEditMode = !!proposalIdToEdit;

    // Get playbook_id - first from URL searchParams, then from CapEx playbook
    const searchParams = useSearchParams();
    const router = useRouter();
    const params = useParams();
    const slug = params?.slug as string;
    const playbookSlug = (params?.playbookSlug as string) || 'capex'; // Fallback to 'capex' for legacy routes
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const { playbooks } = usePlaybooks();
    const capexPlaybook = playbooks.find((p: any) => p.code === 'capex-iq' || p.domain === 'finance');
    const playbookId = searchParams?.get('playbook_id') || capexPlaybook?.id || '';

    // Fetch existing proposal data if in edit mode. Pass playbookSlug/workspaceSlug so the query
    // runs when the panel is outside PlaybookRouteProvider (e.g. Edit -> Cancel -> Edit).
    const { data: existingProposal, isLoading: isLoadingProposal, error: proposalError } = useFetchSingleCapexProposal({
        id: proposalIdToEdit || '',
        enabled: isEditMode,
        playbookSlug: playbookSlug || undefined,
        workspaceSlug: workspaceSlug || undefined,
    });

    // Check if proposal is editable: draft, or on_hold (initiator/GM can edit and attach documents)
    const isDraftStatus = !isEditMode || existingProposal?.status === 'draft' || existingProposal?.status === 'on_hold';

    // Fetch AOP projects for current fiscal year (for proposal form)
    const { data: aopResponse, isLoading: isLoadingAOP, refetch: refetchAOP, error: aopError } = useFetchProjects({
        playbookSlug,
        workspaceSlug,
        page: 1,
        page_size: 100,  // Get all projects for dropdown
        default_to_current_fy: true  // Filter to current fiscal year
    })
    const aopProjects = aopResponse?.items || []

    // Get fiscal year from playbook (single source of truth)
    const { playbook } = usePlaybookFromRoute();
    const currentFiscalYear = playbook?.current_fiscal_year;

    const { searchDepartments } = useSearchDepartments();
    const [selectedDepartmentOption, setSelectedDepartmentOption] = useState<SelectOption | null>(null);
    const [selectedProjectOption, setSelectedProjectOption] = useState<SelectOption | null>(null);
    const [selectedPMOption, setSelectedPMOption] = useState<SelectOption | null>(null);
    const currencySymbol = useCurrencySymbol();
    const { formatAmountLabel, formatAmountPlaceholder } = useAmountFieldLabels();
    const { formatDateLabel } = useDateFieldLabel();
    const [isLoading, setIsLoading] = useState(false)
    const [isAutofilling, setIsAutofilling] = useState(false)
    const [autofillFieldData, setAutofillFieldData] = useState<Record<string, AutofillFieldGroupData>>({})
    const [showInternalDialog, setShowInternalDialog] = useState(false)
    const [showAutofillDialog, setShowAutofillDialog] = useState(false)
    const proposalDetailsRef = useRef<HTMLDivElement>(null)
    const initialValues: ProposalFormValues = {
        name: '',
        proposal_no: '',  // Changed from proposal_number
        amount: undefined,  // No default 0 - field starts empty
        description: '',
        aop_project_id: '',
        category: 'budgeted',  // Default to budgeted
        department_id: '',  // Will be auto-populated from user
        justification: '',
        payback_roi: '',
        cost_breakdown: '',
        attachments: [],
        autofill_context: '',
        files: [],
        pm_name: '',
        proposed_start_date: '',
        proposed_end_date: '',
        total_budget: 0,
        cross_util_type: 'none',  // Default: no cross-util
        cross_util_initiator_selections: [],
    }

    // Initialize React Hook Form with validation on blur for immediate feedback
    const {
        handleSubmit: handleFormSubmit,
        watch,
        setValue,
        reset,
        formState: { errors, dirtyFields, touchedFields, isValid },
        trigger
    } = useForm<ProposalFormValues>({
        resolver: zodResolver(proposalFormSchema),
        defaultValues: { ...initialValues, ...propInitialValues },
        mode: 'onBlur', // Validate on blur for immediate feedback
        reValidateMode: 'onChange', // Re-validate on change after first blur
    });

    const formData = watch();

    /** Editing a saved draft: skip live /budget/check on initial load — it fires on every open,
     *  shows false "shortfall", and pushes users into cross-util.
     *  Once the user changes the amount or project, re-enable the check so cross-util is triggered. */
    const hasBudgetFieldChanged = !!(dirtyFields.amount || dirtyFields.aop_project_id);
    const isEditingDraft =
        isEditMode &&
        !isLoadingProposal &&
        existingProposal?.status === 'draft' &&
        !hasBudgetFieldChanged;

    // Run validation once on mount so Submit/Save as Draft are disabled by default (isValid false until required fields are filled)
    useEffect(() => {
        trigger();
    }, [trigger]);
    
    // Get department_id and category from form for useSearchProjects
    const departmentId = watch('department_id');
    const category = watch('category');
    const { searchProjects } = useSearchProjects({
        playbookSlug,
        workspaceSlug,
        departmentId: category === 'budgeted' ? (departmentId || undefined) : undefined,
        fiscalYear: currentFiscalYear,
        pageSize: 100,
        unbudgetedOnly: category === 'unbudgeted',
    });

    // Search users for Project Manager dropdown
    const searchUsers = useCallback(async (searchTerm: string): Promise<SelectOption[]> => {
        const params = new URLSearchParams({
            page: '1',
            page_size: '20',
        });

        if (searchTerm.trim()) {
            params.set('search', searchTerm.trim());
        }

        const response = await fetchClient(`/core/users?${params.toString()}`);
        if (!response.ok) {
            throw new Error('Failed to fetch users');
        }

        const result = await response.json();
        const items = Array.isArray(result?.data) 
            ? result.data 
            : result?.data?.items || [];

        return items.map((user: any) => ({
            value: user.id,
            label: user.full_name || user.name || user.email || 'Unknown User',
            // Store both ID and name for display
            meta: { name: user.full_name || user.name || user.email || 'Unknown User' }
        }));
    }, []);

    // Fetch department-specific projects for budgeted AOP dropdown (exclude projects with planned=0 for the FY)
    const { data: deptProjectsResponse, isLoading: isLoadingDeptProjects, error: deptProjectsError } = useFetchProjects({
        playbookSlug,
        workspaceSlug,
        department_id: departmentId || undefined,
        page: 1,
        page_size: 100,
        default_to_current_fy: true,
        exclude_zero_planned: true,
        enabled: !!departmentId && formData.category === 'budgeted'
    });
    const deptAopProjects = deptProjectsResponse?.items || [];

    // Fetch unbudgeted projects (planned=0) for unbudgeted proposal dropdown
    const { data: unbudgetedProjectsResponse } = useFetchProjects({
        playbookSlug,
        workspaceSlug,
        page: 1,
        page_size: 100,
        default_to_current_fy: true,
        unbudgeted_only: true,
        enabled: formData.category === 'unbudgeted'
    });
    const unbudgetedProjects = unbudgetedProjectsResponse?.items || [];

    // Scrollable list for AOP project dropdown: budgeted = dept projects; unbudgeted = unbudgeted-only list
    const aopProjectInitialOptions = useMemo(() => {
        if (formData.category === 'budgeted') {
            if (!formData.department_id || !deptAopProjects.length) return undefined;
            return deptAopProjects.map((project) => {
                const projectNo = project.project_no ?? 'N/A';
                const namePreview = project.name
                    ? (project.name.length > 15 ? `${project.name.substring(0, 15)}...` : project.name)
                    : 'N/A';
                const budgetAvailable = project.total_available_display ?? project.fiscal_year_available_display ?? '';
                const label = budgetAvailable
                    ? `${projectNo} · ${namePreview} (${budgetAvailable} available)`
                    : `${projectNo} · ${namePreview}`;
                return { value: project.id, label };
            });
        }
        // Unbudgeted: show unbudgeted projects with "0" for budget
        if (!unbudgetedProjects.length) return undefined;
        return unbudgetedProjects.map((project) => {
            const projectNo = project.project_no ?? 'N/A';
            const namePreview = project.name
                ? (project.name.length > 15 ? `${project.name.substring(0, 15)}...` : project.name)
                : 'N/A';
            const budgetDisplay = project.fiscal_year_planned_display ?? project.fiscal_year_available_display ?? '₹0';
            const label = `${projectNo} · ${namePreview} (${budgetDisplay} planned)`;
            return { value: project.id, label };
        });
    }, [formData.category, formData.department_id, deptAopProjects, unbudgetedProjects]);

    // Surface fetch errors to the user (edit-mode proposal, AOP projects, department projects)
    useEffect(() => {
        if (proposalError) {
            toast.error('Failed to load proposal', {
                description: proposalError instanceof Error ? proposalError.message : 'Please try again.',
            });
        }
    }, [proposalError]);
    useEffect(() => {
        if (aopError) {
            toast.error('Failed to load AOP projects', {
                description: aopError instanceof Error ? aopError.message : 'Project list may be incomplete.',
            });
        }
    }, [aopError]);
    useEffect(() => {
        if (deptProjectsError) {
            toast.error('Failed to load department projects', {
                description: deptProjectsError instanceof Error ? deptProjectsError.message : 'Cross-util project list may be incomplete.',
            });
        }
    }, [deptProjectsError]);

    const [attachments, setAttachments] = useState<Attachment[]>([])
    const createMutation = useMutateCreateAndSubmitCapex()
    const updateMutation = useMutateUpdateCapex(proposalIdToEdit || '')
    const submitMutation = useMutateSubmitProposal()
    const autofillMutation = useMutateCapexAutofill()

    const [submitError, setSubmitError] = useState<string | null>(null)

    // Check if all mandatory fields are filled
    const isMandatoryFieldsFilled = useMemo(() => {
        const hasName = formData.name && formData.name.trim().length > 0;
        const hasAmount = formData.amount && formData.amount > 0 && formData.amount <= 10000000;
        const hasDescription = formData.description && formData.description.trim().length > 0;
        const hasJustification = formData.justification && formData.justification.trim().length > 0;
        const hasCategory = formData.category === 'budgeted' || formData.category === 'unbudgeted';
        const hasStartDate = formData.proposed_start_date && formData.proposed_start_date.trim().length > 0;
        const hasEndDate = formData.proposed_end_date && formData.proposed_end_date.trim().length > 0;

        // Both budgeted and unbudgeted require aop_project_id
        const hasAopProject = formData.aop_project_id && formData.aop_project_id.length > 0;

        return hasName && hasAmount && hasDescription && hasJustification && hasCategory && hasAopProject && hasStartDate && hasEndDate;
    }, [formData.name, formData.amount, formData.description, formData.justification, formData.category, formData.aop_project_id, formData.proposed_start_date, formData.proposed_end_date])

    // Updated updateFormData to work with React Hook Form – validate after update so errors show
    const updateFormData = (data: Partial<ProposalFormValues>) => {
        Object.keys(data).forEach((key) => {
            const k = key as keyof ProposalFormValues;
            let val = data[k];
            if (k === 'amount') {
                const parsed = parseSingleAmount(val);
                val = parsed !== undefined ? parsed : val;
            }
            setValue(k, val, {
                shouldDirty: true,
                shouldValidate: true,
            });
        });
    };

    // Helper to trigger field validation on blur for immediate feedback
    const handleFieldBlur = useCallback((fieldName: keyof ProposalFormValues) => {
        trigger(fieldName);
    }, [trigger]);

    // Helper function to handle file uploads
    const handleFileUpload = (files?: File[]) => {
        let newAttachments: Attachment[] = [];
        if (files && files?.length > 0) {
            newAttachments = files.map((file: File) => ({
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified,
                file: file
            }));
            setAttachments([...attachments, ...newAttachments]);
            const currentFiles = formData.files || [];
            updateFormData({ files: [...currentFiles, ...files] });
        } else {
            setAttachments([]);
            updateFormData({ files: [] });
        }
    };

    // Handler for autofill files - memoized to prevent unnecessary re-renders
    const handleAutofillFilesChange = useCallback((autofillFiles: File[]) => {
        // Convert File[] to Attachment[] and merge with existing attachments
        const newAttachments: Attachment[] = autofillFiles.map(file => ({
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified,
            file,
        }));
        // Replace any previous autofill attachments with the new ones
        // Keep manual attachments (those without matching autofill files)
        setAttachments(prev => {
            const manualAttachments = prev.filter(a =>
                !newAttachments.some(na => na.name === a.name && na.size === a.size)
            );
            return [...manualAttachments, ...newAttachments];
        });
        // Sync files to form data so handleSubmit can include them in the payload
        setValue('files', autofillFiles, { shouldDirty: true });
    }, [setValue]);

    const resetFormData = () => {
        reset(initialValues);
    }

    // Effect to populate form with existing proposal data when in edit mode
    // Use ref to avoid double-init and ensure we never block on AOP (form shows immediately)
    const [isFormInitialized, setIsFormInitialized] = useState(false);
    const initializedProposalIdRef = useRef<string | null>(null);

    useEffect(() => {
        if (!isEditMode || isLoadingProposal || !existingProposal) return;
        const proposalId = proposalIdToEdit ?? '';
        if (!proposalId) return;
        // Already initialized for this proposal (avoids re-run from effect deps churn) — still show form
        if (initializedProposalIdRef.current === proposalId) {
            setIsFormInitialized(true);
            return;
        }

        const isBudgeted = existingProposal.category === 'budgeted';
        // Do not wait for AOP: init form as soon as proposal is loaded so UI is never stuck
        // Use proposal name (or aop_project_name from API); AOP dropdown can fill when it loads
        let proposalName = existingProposal.name || (existingProposal as any).aop_project_name || '';
        if (isBudgeted && existingProposal.aop_project_id && aopProjects.length > 0) {
            const selectedProject = aopProjects.find(p => p.id === existingProposal.aop_project_id);
            if (selectedProject) proposalName = selectedProject.name;
        }

        try {
            // Normalize date to YYYY-MM-DD for input[type=date] (API may return ISO datetime, date-only string, or number)
            const toDateOnly = (v: string | number | null | undefined): string => {
                if (v == null || v === '') return '';
                if (typeof v === 'number') {
                    const d = new Date(v);
                    if (!Number.isNaN(d.getTime())) {
                        const y = d.getFullYear();
                        const m = String(d.getMonth() + 1).padStart(2, '0');
                        const day = String(d.getDate()).padStart(2, '0');
                        return `${y}-${m}-${day}`;
                    }
                    return '';
                }
                const s = String(v).trim();
                if (!s) return '';
                // Already YYYY-MM-DD (10 chars)
                if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
                // ISO datetime (e.g. 2025-03-13T00:00:00 or 2025-03-13T00:00:00.000Z)
                if (s.length >= 10 && s[4] === '-' && s[7] === '-') return s.slice(0, 10);
                const d = new Date(s);
                if (!Number.isNaN(d.getTime())) {
                    const y = d.getFullYear();
                    const m = String(d.getMonth() + 1).padStart(2, '0');
                    const day = String(d.getDate()).padStart(2, '0');
                    return `${y}-${m}-${day}`;
                }
                return '';
            };

            // Read dates from API (support both snake_case and camelCase)
            const rawStart = (existingProposal as any).proposed_start_date ?? (existingProposal as any).proposedStartDate;
            const rawEnd = (existingProposal as any).proposed_end_date ?? (existingProposal as any).proposedEndDate;
            const startDateStr = toDateOnly(rawStart);
            const endDateStr = toDateOnly(rawEnd);

            // Map the existing proposal data to form values (include all fields for draft/edit)
            const mappedData: ProposalFormValues = {
                name: proposalName,
                proposal_no: existingProposal.proposal_no || '',
                amount: (() => {
                    const raw = existingProposal.amount ?? existingProposal.total_cost ?? existingProposal.budget_requested;
                    if (raw == null || raw === '') return undefined;
                    const num = typeof raw === 'number' ? raw : parseFloat(String(raw));
                    return Number.isNaN(num) ? undefined : num;
                })(),
                description: existingProposal.description || '',
                aop_project_id: (existingProposal.aop_project_id != null ? String(existingProposal.aop_project_id) : '') || '',
                category: (existingProposal.category as 'budgeted' | 'unbudgeted') || 'unbudgeted',
                department_id: (existingProposal.department_id != null ? String(existingProposal.department_id) : '') || '',
                justification: existingProposal.justification || '',
                payback_roi: existingProposal.payback_roi || '',
                cost_breakdown: existingProposal.cost_breakdown ? JSON.stringify(existingProposal.cost_breakdown) : '',
                attachments: [],
                autofill_context: '',
                files: [],
                cross_util_type: (existingProposal.cross_util_type as 'internal' | 'external' | 'none') || 'none',
                cross_util_initiator_selections: existingProposal.cross_util_initiator_selections || [],
                pm_name: existingProposal.pm_name || '',
                proposed_start_date: startDateStr,
                proposed_end_date: endDateStr,
                total_budget: existingProposal.total_budget != null ? Number(existingProposal.total_budget) : undefined
            };

            // Reset form with existing data
            reset({ ...mappedData, ...propInitialValues });

            // Explicitly set category to ensure it updates (workaround for React Hook Form race condition)
            if (mappedData.category) {
                setValue('category', mappedData.category);
            }

            // Force date fields into the form: native input[type=date] often ignores reset() until setValue runs later.
            const applyDates = () => {
                setValue('proposed_start_date', startDateStr, { shouldValidate: false });
                setValue('proposed_end_date', endDateStr, { shouldValidate: false });
            };
            setTimeout(applyDates, 0);
            setTimeout(applyDates, 50);

            if (existingProposal.department_id) {
                const departmentLabel =
                    existingProposal.department_display ||
                    existingProposal.department_name ||
                    existingProposal.department ||
                    'Selected department';

                setSelectedDepartmentOption({
                    value: existingProposal.department_id,
                    label: departmentLabel,
                });
            }

            if (existingProposal.aop_project_id && existingProposal.aop_project_name) {
                setSelectedProjectOption({
                    value: existingProposal.aop_project_id,
                    label: `${existingProposal.aop_project_name} · ${existingProposal.aop_project_id}`,
                });
            }

            if (existingProposal.pm_name) {
                setSelectedPMOption({
                    value: existingProposal.pm_name, // Use name as value since we're storing name
                    label: existingProposal.pm_name,
                    meta: { name: existingProposal.pm_name }
                } as SelectOption);
            }
        } catch (e) {
            console.error('[FormProposal] Edit init error:', e);
        } finally {
            initializedProposalIdRef.current = proposalId;
            setIsFormInitialized(true);
        }
    }, [isEditMode, existingProposal, isLoadingProposal, proposalIdToEdit, reset, setValue, aopProjects.length]);

    // Reset initialization only when proposal ID actually changes (so Edit -> Cancel -> Edit re-inits).
    // Use `null` as sentinel so we can distinguish "never set" from "set to undefined" (create mode).
    const prevProposalIdRef = useRef<string | undefined | null>(null);
    useEffect(() => {
        if (prevProposalIdRef.current === null) {
            // First run after mount — just record the initial proposalId without resetting.
            // Resetting here races with the init effect above when React Query returns
            // cached data synchronously: both effects fire in one commit, init sets
            // isFormInitialized(true), then this effect overwrites it with false,
            // and neither re-runs because deps are unchanged — locking the form on
            // "Initializing form..." permanently.
            prevProposalIdRef.current = proposalIdToEdit;
            return;
        }
        if (prevProposalIdRef.current !== proposalIdToEdit) {
            prevProposalIdRef.current = proposalIdToEdit;
            initializedProposalIdRef.current = null;
            setIsFormInitialized(false);
        }
    }, [proposalIdToEdit]);

    // Re-apply proposed start/end dates when editing (native date inputs can miss initial setValue)
    useEffect(() => {
        if (!isEditMode || !existingProposal || !isFormInitialized) return;
        const rawStart = (existingProposal as any).proposed_start_date ?? (existingProposal as any).proposedStartDate;
        const rawEnd = (existingProposal as any).proposed_end_date ?? (existingProposal as any).proposedEndDate;
        if (rawStart == null && rawEnd == null) return;
        const toYMD = (v: string | number | null | undefined): string => {
            if (v == null || v === '') return '';
            if (typeof v === 'number') {
                const d = new Date(v);
                return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            }
            const s = String(v).trim();
            if (s.length >= 10 && s[4] === '-' && s[7] === '-') return s.slice(0, 10);
            const d = new Date(s);
            return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        };
        const start = toYMD(rawStart);
        const end = toYMD(rawEnd);
        const id = setTimeout(() => {
            setValue('proposed_start_date', start, { shouldValidate: false });
            setValue('proposed_end_date', end, { shouldValidate: false });
        }, 100);
        return () => clearTimeout(id);
    }, [isEditMode, existingProposal, isFormInitialized, setValue]);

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
            toast.error("error" in result ? result.error : "Failed to extract information from documents");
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

        // Clear form fields that were populated by autofill
        const fieldsToClear: Partial<ProposalFormValues> = {};
        Object.keys(autofillFieldData).forEach(fieldKey => {
            // Reset to empty/undefined based on field type
            const fieldValue = formData[fieldKey as keyof ProposalFormValues];
            if (fieldValue !== undefined && fieldValue !== null && fieldValue !== '') {
                // Only clear if the field value matches the autofill suggestion
                // This prevents clearing manually edited fields
                const autofillValue = autofillFieldData[fieldKey]?.value;
                if (JSON.stringify(fieldValue) === JSON.stringify(autofillValue)) {
                    // Reset to empty based on type
                    if (typeof fieldValue === 'string') {
                        fieldsToClear[fieldKey as keyof ProposalFormValues] = '' as any;
                    } else if (typeof fieldValue === 'number') {
                        fieldsToClear[fieldKey as keyof ProposalFormValues] = undefined as any;
                    } else {
                        fieldsToClear[fieldKey as keyof ProposalFormValues] = undefined as any;
                    }
                }
            }
        });

        // Apply field clearing
        if (Object.keys(fieldsToClear).length > 0) {
            updateFormData(fieldsToClear);
        }

        // Clear all autofill suggestions
        setAutofillFieldData({});

        toast.info(`Dismissed ${fieldCount} suggestion${fieldCount > 1 ? 's' : ''}`);
    };

    const handleRegenerateAll = async () => {
        if (!formData.files || formData.files.length === 0) {
            toast.error('Upload at least one document before regenerating suggestions');
            return;
        }

        const hasSuggestions = Object.keys(autofillFieldData).length > 0;

        if (hasSuggestions) {
            setAutofillFieldData((previous) => {
                const updated: Record<string, AutofillFieldGroupData> = {};
                Object.entries(previous).forEach(([key, value]) => {
                    updated[key] = { ...value, generating: true };
                });
                return updated;
            });
        }

        toast.info('Regenerating suggestions from uploaded documents...');

        try {
            setIsAutofilling(true);
            await handleSmartAutoFill();
        } finally {
            setIsAutofilling(false);
        }
    };

    const { handleSmartAutoFill, isLoadingAutoFill } = useHandleSmartAutoFill(
        attachments,
        formData.autofill_context || '',
        formData.aop_project_id ? 'budgeted' : 'unbudgeted',
        formData.aop_project_id,
        undefined, // category for API (different from proposal type)
        undefined, // priority
        handleAutofillResponse
    );

    const autofillBusy = isAutofilling || isLoadingAutoFill;

    // Budget /check API compares amount to AOP available in lakhs (same unit as proposal.amount).
    // Do not multiply by 1e5 here — that double-scaled vs backend and broke shortfall math.
    const requestedAmountLacs = formData.amount && formData.amount > 0 ? formData.amount : 0;

    // Fetch project budget info when project is selected
    const { data: projectBudget } = useProjectBudget({
        playbookSlug,
        project_id: formData.aop_project_id || undefined,
        enabled: !!formData.aop_project_id && formData.category === 'budgeted'
    });
    
    // Extract single project budget (hook returns single or array)
    const projectBudgetInfo = projectBudget && !Array.isArray(projectBudget) 
        ? projectBudget 
        : Array.isArray(projectBudget) && projectBudget.length > 0 
            ? projectBudget[0] 
            : null;

    // Use backend API to get all formatted display values (no client-side formatting)
    const backendBudgetCheck = useCheckBudget({
        department_id: formData.department_id || '',
        // Prefer playbook FY (account setting); project-budget API uses calendar FY and can diverge.
        fiscal_year: currentFiscalYear ?? projectBudgetInfo?.current_fiscal_year ?? new Date().getFullYear(),
        amount: requestedAmountLacs,
        aop_project_id: formData.aop_project_id || undefined,
        enabled:
            formData.category === 'budgeted' &&
            !!formData.department_id &&
            !!formData.amount &&
            requestedAmountLacs > 0 &&
            !!formData.aop_project_id &&
            !isEditingDraft,
    });

    // Ignore cached budget check while editing a draft (avoid stale query data showing shortfall)
    const budgetCheck = isEditingDraft ? undefined : backendBudgetCheck.data;

    /**
     * When /budget/check is disabled (e.g. opening a saved draft), still derive shortfall from
     * project-budget FY row so Internal/External cross-util radios show (handover regression).
     */
    const effectiveBudgetCheck = useMemo((): BudgetCheckResult | undefined => {
        if (budgetCheck) return budgetCheck;
        if (formData.category !== 'budgeted' || !projectBudgetInfo?.current_year) return undefined;
        if (!requestedAmountLacs || requestedAmountLacs <= 0) return undefined;
        if (!formData.aop_project_id || !formData.department_id) return undefined;
        const avail = Number(projectBudgetInfo.current_year.available ?? 0);
        if (!Number.isFinite(avail)) return undefined;
        if (requestedAmountLacs <= avail) return undefined;
        const shortfall = requestedAmountLacs - avail;
        return {
            has_sufficient: false,
            required: requestedAmountLacs,
            required_display: formatInrCrLFromLacs(requestedAmountLacs),
            available: avail,
            available_display:
                projectBudgetInfo.current_year.available_display || formatInrCrLFromLacs(avail),
            shortfall,
            shortfall_display: formatInrCrLFromLacs(shortfall),
            fiscal_year: projectBudgetInfo.current_fiscal_year,
            department_id: formData.department_id || null,
        };
    }, [
        budgetCheck,
        formData.category,
        formData.aop_project_id,
        formData.department_id,
        projectBudgetInfo,
        requestedAmountLacs,
    ]);

    // CrossUtilAllocationDialog divides by unit multiplier — expects absolute rupees.
    // /budget/check returns shortfall in lakhs; proposal.budget_shortfall is stored in lakhs.
    // Unbudgeted: there is no AOP project budget line, so the reference amount to cover via cross-util is the full requested budget (lakhs → absolute rupees).
    const internalCrossUtilShortfallRupees =
        formData.category === 'unbudgeted' &&
        formData.amount != null &&
        Number.isFinite(Number(formData.amount)) &&
        Number(formData.amount) > 0
            ? Number(formData.amount) * 100_000
            : effectiveBudgetCheck?.shortfall != null
              ? Number(effectiveBudgetCheck.shortfall) * 100_000
              : existingProposal?.budget_shortfall != null &&
                  Number.isFinite(Number(existingProposal.budget_shortfall))
                ? Number(existingProposal.budget_shortfall) * 100_000
                : 0;

    const handleDepartmentChange = useCallback(
        (departmentId: string, option?: SelectOption) => {
            setValue('department_id', departmentId, { shouldDirty: true });
            if (option) {
                setSelectedDepartmentOption(option);
            } else if (!departmentId) {
                setSelectedDepartmentOption(null);
            }
            // Clear AOP project selection when department changes since projects are filtered by department
            if (formData.aop_project_id) {
                setValue('aop_project_id', '', { shouldDirty: true });
                setSelectedProjectOption(null);
                setValue('name', '', { shouldDirty: true });
            }
        },
        [setValue, formData.aop_project_id]
    );

    // Handle AOP project selection
    const handleAOPProjectChange = (aopProjectId: string, option?: SelectOption | null) => {
        if (!aopProjectId) {
            setSelectedProjectOption(null);
            updateFormData({
                aop_project_id: '',
                name: '',
                amount: undefined
            });
            return;
        }

        if (option) {
            setSelectedProjectOption(option);
        }

        const projectList = formData.category === 'budgeted' ? deptAopProjects : unbudgetedProjects;
        const selectedProject = projectList.find((p: { id: string }) => p.id === aopProjectId);
        const fallbackName = typeof option?.label === 'string' ? option.label.split('·')[1]?.trim()?.replace(/\s*\([^)]*\)\s*$/, '') : undefined;

        updateFormData({
            aop_project_id: aopProjectId,
            name: selectedProject?.name || fallbackName || '',
            total_budget: selectedProject?.total_budget ?? (formData.category === 'unbudgeted' ? undefined : formData.total_budget),
            department_id: selectedProject?.department_id || formData.department_id,
        });
        if (selectedProject?.department_id && selectedProject?.department_name) {
            setSelectedDepartmentOption({ value: selectedProject.department_id, label: selectedProject.department_name });
        }
        trigger('aop_project_id');
    };

    // Handle category change
    const handleCategoryChange = (newCategory: 'budgeted' | 'unbudgeted') => {
        updateFormData({
            category: newCategory,
            aop_project_id: '',  // Require fresh selection when switching category
            total_budget: newCategory === 'unbudgeted' ? undefined : formData.total_budget,
            cross_util_type: newCategory === 'unbudgeted' ? 'none' : formData.cross_util_type,  // Unbudgeted default: Fresh
        });
        setSelectedProjectOption(null);
        if (newCategory === 'budgeted' && aopProjects.length === 0) {
            refetchAOP();
        }
    };



    const handleSubmit = async (data: ProposalFormValues) => {
        try {
            setIsLoading(true);
            setSubmitError(null); // Clear any previous errors

            // Maps the formData to the payload
            const { autofill_context, attachments: _formAttachments, cost_breakdown: rawCostBreakdown, ...rest } = data;

            // Parse cost_breakdown from JSON string back to object for the API;
            // drop it entirely if it's not valid JSON (plain text descriptions are not accepted by the backend).
            let parsedCostBreakdown: Record<string, unknown> | undefined;
            if (rawCostBreakdown && typeof rawCostBreakdown === 'string') {
                try {
                    parsedCostBreakdown = JSON.parse(rawCostBreakdown);
                } catch {
                    // not valid JSON -- omit from payload
                }
            } else if (rawCostBreakdown && typeof rawCostBreakdown === 'object') {
                parsedCostBreakdown = rawCostBreakdown as Record<string, unknown>;
            }

            if (isEditMode) {
                // Update existing proposal (total_budget: number | undefined, not null)
                let updatePayload: UpdateCapexRequest = {
                    ...rest,
                    amount: rest.amount ?? 0,
                    description: rest.description || '', // Ensure description is always provided
                    total_budget: rest.total_budget ?? undefined,
                    ...(parsedCostBreakdown ? { cost_breakdown: parsedCostBreakdown } : {}),
                };

                // Preserve cross-utilization and date fields before filtering
                const crossUtilType = updatePayload.cross_util_type;
                const crossUtilSelections = updatePayload.cross_util_initiator_selections;
                const proposedStartDate = rest.proposed_start_date;
                const proposedEndDate = rest.proposed_end_date;

                // filter out empty strings
                updatePayload = filterEmptyStrings(updatePayload) as UpdateCapexRequest;

                // Restore cross-utilization fields after filtering (required for workflow routing)
                if (crossUtilType) {
                    (updatePayload as any)['cross_util_type'] = crossUtilType;
                }
                if (crossUtilSelections && crossUtilSelections.length > 0) {
                    (updatePayload as any)['cross_util_initiator_selections'] = crossUtilSelections;
                }
                // Restore date fields so draft update persists start/end dates
                if (proposedStartDate) {
                    (updatePayload as any).proposed_start_date = proposedStartDate;
                }
                if (proposedEndDate) {
                    (updatePayload as any).proposed_end_date = proposedEndDate;
                }

                // Add files if any attachments exist (uploaded via separate endpoint after PATCH)
                if (attachments && attachments.length > 0) {
                    const files = attachments
                        .filter(att => att?.file instanceof File)
                        .map(attachment => attachment.file as File);
                    if (files.length > 0) {
                        updatePayload.files = files;
                    }
                } else if (data.files && data.files.length > 0) {
                    updatePayload.files = data.files.filter((f): f is File => f instanceof File);
                }

                // this will throw if response is not ok
                await updateMutation.mutateAsync(updatePayload);
            } else {
                // Create new proposal (amount is required by schema refine; ensure type for API)
                let capexPayload: CreateAndSubmitCapexRequest = {
                    ...rest,
                    amount: rest.amount ?? 0,
                    ...(currentFiscalYear != null && Number.isFinite(currentFiscalYear)
                        ? { fiscal_year: currentFiscalYear }
                        : {}),
                    ...(parsedCostBreakdown ? { cost_breakdown: parsedCostBreakdown } : {}),
                };

                // Set submit_immediately based on status
                capexPayload['submit_immediately'] = capexPayload['status'] === 'draft' ? false : true;

                // Add workflow_definition_id if available
                if (workflowId) {
                    capexPayload['workflow_definition_id'] = workflowId;
                }

                // Preserve cross-utilization fields before filtering
                const crossUtilType = capexPayload.cross_util_type;
                const crossUtilSelections = capexPayload.cross_util_initiator_selections;

                // filter out empty strings but preserve important fields like name
                capexPayload = filterEmptyStrings(capexPayload) as CreateAndSubmitCapexRequest;

                // Ensure name field is always present (even if empty) as backend may require it
                if (!('name' in capexPayload)) {
                    (capexPayload as CreateAndSubmitCapexRequest & { name: string }).name = rest.name || '';
                }

                // Restore cross-utilization fields after filtering (required for workflow routing)
                if (crossUtilType) {
                    (capexPayload as any)['cross_util_type'] = crossUtilType;
                }
                if (crossUtilSelections && crossUtilSelections.length > 0) {
                    (capexPayload as any)['cross_util_initiator_selections'] = crossUtilSelections;
                }
                // Restore date fields after filtering (so draft save persists them and they load on edit)
                if (rest.proposed_start_date) {
                    (capexPayload as any).proposed_start_date = rest.proposed_start_date;
                }
                if (rest.proposed_end_date) {
                    (capexPayload as any).proposed_end_date = rest.proposed_end_date;
                }
                if (currentFiscalYear != null && Number.isFinite(currentFiscalYear)) {
                    (capexPayload as any).fiscal_year = currentFiscalYear;
                }

                // Add playbook_id AFTER filtering (required by backend, must not be filtered out)
                if (!playbookId) {
                    throw new Error('playbook_id is required. Please ensure CapExIQ playbook is configured.');
                }
                (capexPayload as any)['playbook_id'] = playbookId;

                // Add files if any attachments exist (use local state, not form data)
                if (attachments && attachments.length > 0) {
                    // Convert Attachment objects to File objects
                    const files = attachments
                        .filter(att => att?.file instanceof File)
                        .map(attachment => attachment.file as File);
                    if (files.length > 0) {
                        capexPayload.files = files;
                    }
                } else if (data.files && data.files.length > 0) {
                    // Fallback: Use files from form data if available
                    capexPayload.files = data.files.filter((f): f is File => f instanceof File);
                }

                // this will throw if response is not ok
                await createMutation.mutateAsync(capexPayload);
            }

            const isDraftSave = !isEditMode && (data as ProposalFormValues & { status?: string }).status === 'draft';

            if (isDraftSave) {
                if (!isEditMode) {
                    resetFormData();
                }
                // Close dialog/view so user does not submit again and create duplicate entries
                if (onSuccessSubmit) {
                    onSuccessSubmit({ draft: true });
                } else {
                    toast.success('Proposal saved as draft');
                }
            } else {
                // Only reset and close on full submit
                if (!isEditMode) {
                    resetFormData();
                }
                if (onSuccessSubmit) {
                    onSuccessSubmit();
                } else {
                    toast.success(isEditMode ? 'Proposal updated successfully!' : 'Proposal submitted successfully!');
                }
            }

        } catch (error: any) {
            console.error('Error creating CapEx request:', error);

            // Extract meaningful error message from different error sources
            let errorMessage = 'An unexpected error occurred. Please try again.';
            let showActionButton = false;
            let actionLabel = '';
            let actionUrl = '';

            // Check for approval matrix configuration errors
            if (error?.code === 'NO_APPROVAL_MATRIX' || error?.code === 'NO_APPROVAL_CHAIN') {
                errorMessage = error.message;
                showActionButton = true;
                actionLabel = 'Configure Approval Matrix';
                // Use new path-based routing if available, fallback to old route
                actionUrl = (slug && playbookSlug)
                    ? `/${slug}/playbooks/${playbookSlug}/approval-matrices`
                    : '/finance/settings/approval-matrices';

                // Show more detailed toast for configuration errors
                toast.error('Configuration Required', {
                    description: error.errors?.suggestion || errorMessage,
                    duration: 8000,
                    action: {
                        label: actionLabel,
                        onClick: () => {
                            if (slug && playbookSlug) {
                                router.push(actionUrl);
                            } else {
                                window.location.href = actionUrl;
                            }
                        }
                    }
                });
            }
            // Check if it's a NetworkError from api-client
            else if (error?.name === 'NetworkError') {
                if (error.isTimeout) {
                    errorMessage = 'Request timed out. Please try again.';
                } else {
                    errorMessage = error.message || 'Network error occurred.';
                }
                toast.error(errorMessage, { duration: 6000 });
            }
            // Check for regular Error with message (from mutation)
            else if (error?.message && typeof error.message === 'string') {
                errorMessage = error.message;
                toast.error(errorMessage, { duration: 6000 });
            }
            // Check for Axios-style response errors
            else if (error?.response?.data) {
                const data = error.response.data;
                // Check if detail is an object with a message property
                if (data.detail && typeof data.detail === 'object' && data.detail.message) {
                    errorMessage = data.detail.message;
                } else if (typeof data.detail === 'string') {
                    errorMessage = data.detail;
                } else if (data.message) {
                    errorMessage = data.message;
                } else if (data.error) {
                    errorMessage = data.error;
                } else {
                    errorMessage = 'Server error occurred.';
                }
                toast.error(errorMessage, { duration: 6000 });
            }
            // Check for fetch Response errors
            else if (error?.status && error?.statusText) {
                errorMessage = `${error.status}: ${error.statusText}`;
                toast.error(errorMessage, { duration: 6000 });
            }
            // Check for string errors
            else if (typeof error === 'string') {
                errorMessage = error;
                toast.error(errorMessage, { duration: 6000 });
            }
            else {
                toast.error(errorMessage, { duration: 6000 });
            }

            // Set error in state for inline display
            setSubmitError(errorMessage);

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
        // For drafts, we don't require full validation
        // Users should be able to save incomplete proposals as drafts

        // Validate playbook_id is available
        if (!playbookId) {
            toast.error('Playbook ID required', {
                description: 'Please ensure CapExIQ playbook is configured before saving.'
            });
            return;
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
    };

    const handleSubmitForApproval = async () => {
        // Submit a draft proposal for approval (edit mode only)
        if (!proposalIdToEdit) {
            toast.error('Proposal ID not found');
            return;
        }

        try {
            setIsLoading(true);

            // For draft proposals, directly submit for approval
            // The backend will handle any necessary updates during submission
            await submitMutation.mutateAsync({
                proposalId: proposalIdToEdit,
                notes: 'Submitted for approval'
            });

            // Success
            resetFormData();
            if (onSuccessSubmit) {
                onSuccessSubmit();
            } else {
                toast.success('Proposal submitted for approval successfully!');
            }

        } catch (error: any) {
            console.error('Error submitting proposal for approval:', error);
            toast.error('Failed to submit proposal', {
                description: error.message || 'An error occurred'
            });
        } finally {
            setIsLoading(false);
        }
    };


    // UNCOMENT THESE ONCE THE DRAFT LOGIC IS DONE IN THE BACKEND

    // // Only validate dirty fields for drafts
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

    const handleFilesSelected = (filesPayload: File[]) => {
        if (filesPayload.length > 0) {
            const files = Array.from(filesPayload || []);
            handleFileUpload(files);
        }
    };

    const handleFileRemove = () => {
        handleFileUpload();
    };

    // ✅ Cleanup handler for Autofill dialog
    const handleAutofillDialogClose = (open: boolean) => {
        setShowAutofillDialog(open);
        if (!open) {
            // Clear autofill-specific state when dialog closes
            updateFormData({ autofill_context: '' });
        }
    };

    // Removed automatic autofill on attachment upload
    // User must explicitly click the Smart Autofill button

    // In edit mode, show loading while fetching proposal data or required dependencies
    if (isEditMode && (isLoadingProposal || !isFormInitialized)) {
        // Determine what we're waiting for
        let loadingMessage = 'Loading proposal...';
        if (!isLoadingProposal && existingProposal) {
            if (existingProposal.category === 'budgeted' && isLoadingAOP) {
                loadingMessage = 'Loading AOP projects...';
            } else {
                loadingMessage = 'Initializing form...';
            }
        }

        return (
            <div className="px-6 py-4 flex items-center justify-center min-h-[400px]">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">{loadingMessage}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="px-4 py-3">
            <form onSubmit={handleFormSubmit((data) => handleSubmit(data))} className="space-y-3 max-w-5xl">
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

                {/* Smart Autofill Section - Moved to top to avoid resetting fields below */}
                <div className="mb-4">
                    <AutofillSection
                        onExtract={async (files, context) => {
                            const result = await autofillMutation.mutateAsync({
                                files,
                                proposal_type: formData.aop_project_id ? 'budgeted' : 'unbudgeted',
                                aop_id: formData.aop_project_id,
                                additional_context: context || 'Please analyze the uploaded files and provide CapEx proposal details.',
                            });

                            return result;
                        }}
                        onFilesChange={handleAutofillFilesChange}
                        onExtractionComplete={(result) => {
                            // Map extraction results to autofillFieldData format for inline suggestions
                            const fieldData: Record<string, AutofillFieldGroupData> = {};

                            if (result.project_name) {
                                fieldData.name = {
                                    value: result.project_name,
                                    confidence: result.confidence_scores?.project_name || 0
                                };
                            }
                            if (result.description) {
                                fieldData.description = {
                                    value: result.description,
                                    confidence: result.confidence_scores?.description || 0
                                };
                            }
                            if (result.justification) {
                                fieldData.justification = {
                                    value: result.justification,
                                    confidence: result.confidence_scores?.justification || 0
                                };
                            }
                            if (result.estimated_cost !== undefined && result.estimated_cost !== null) {
                                const amountValue = parseSingleAmount(result.estimated_cost);
                                if (amountValue !== undefined) {
                                    fieldData.amount = {
                                        value: amountValue,
                                        confidence: result.confidence_scores?.estimated_cost || 0
                                    };
                                }
                            }
                            if (result.timeline) {
                                fieldData.timeline = {
                                    value: result.timeline,
                                    confidence: result.confidence_scores?.timeline || 0
                                };
                            }
                            if (result.vendor) {
                                fieldData.vendor = {
                                    value: result.vendor,
                                    confidence: result.confidence_scores?.vendor || 0
                                };
                            }
                            if (result.payback_roi) {
                                fieldData.payback_roi = {
                                    value: result.payback_roi,
                                    confidence: result.confidence_scores?.payback_roi || 0
                                };
                            }
                            if (result.cost_breakdown) {
                                fieldData.cost_breakdown = {
                                    value: JSON.stringify(result.cost_breakdown, null, 2),
                                    confidence: result.confidence_scores?.cost_breakdown || 0
                                };
                            }

                            // Update autofillFieldData to show inline suggestions
                            setAutofillFieldData(fieldData);
                        }}
                        onAcceptField={(fieldName, value) => {
                            updateFormData({ [fieldName]: value });
                        }}
                        onAcceptAll={(suggestions) => {
                            const updates: Partial<ProposalFormValues> = {};
                            suggestions.forEach(s => {
                                const val = s.fieldName === 'amount' ? (parseSingleAmount(s.value) ?? s.value) : s.value;
                                updates[s.fieldName as keyof ProposalFormValues] = val as any;
                            });
                            updateFormData(updates);
                            // Clear inline suggestions after accepting all
                            setAutofillFieldData({});
                        }}
                        onRejectAll={() => {
                            // Clear all autofill suggestions
                            setAutofillFieldData({});
                        }}
                        disabled={isAutofilling || autofillMutation.isPending}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Category - Budgeted/Unbudgeted */}
                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            Category*
                            {isEditMode && <span className="text-xs text-muted-foreground ml-1">(Read-only after creation)</span>}
                        </label>
                        <Select
                            value={watch('category') || 'budgeted'}
                            onValueChange={(value) => handleCategoryChange(value as 'budgeted' | 'unbudgeted')}
                            options={[
                                { value: 'budgeted', label: 'Budgeted' },
                                { value: 'unbudgeted', label: 'Unbudgeted' }
                            ]}
                            size="sm"
                            disabled={isEditMode}
                        />
                    </div>

                    {/* Department Selector */}
                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            Department*
                            {isEditMode && <span className="text-xs text-muted-foreground ml-1">(Read-only after creation)</span>}
                        </label>
                        <AsyncSelect
                            value={formData.department_id || ''}
                            selectedOption={selectedDepartmentOption}
                            onValueChange={handleDepartmentChange}
                            searchFn={searchDepartments}
                            placeholder="Search departments..."
                            searchPlaceholder="Type to search departments"
                            minQueryLength={0}
                            disabled={isEditMode}
                        />
                    </div>

                    {/* AOP Project - Required for both budgeted and unbudgeted (unbudgeted = select unbudgeted project) */}
                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            {formData.category === 'budgeted' ? 'AOP Project*' : 'Unbudgeted Project*'}
                        </label>
                        {formData.category === 'budgeted' ? (
                            <AsyncSelect
                                key={formData.department_id || 'no-dept'}
                                value={formData.aop_project_id || ''}
                                selectedOption={selectedProjectOption}
                                onValueChange={(projectId, option) => handleAOPProjectChange(projectId, option)}
                                searchFn={searchProjects}
                                initialOptions={aopProjectInitialOptions}
                                placeholder={formData.department_id ? "Search or scroll to select project..." : "Select department first"}
                                searchPlaceholder="Type to search or scroll list"
                                emptyStateText="Scroll to browse or type to search"
                                minQueryLength={0}
                                autoFocusSearch={false}
                                disabled={isEditMode || !formData.department_id}
                                aria-invalid={!!errors.aop_project_id}
                            />
                        ) : (
                            <AsyncSelect
                                key="unbudgeted-projects"
                                value={formData.aop_project_id || ''}
                                selectedOption={selectedProjectOption}
                                onValueChange={(projectId, option) => handleAOPProjectChange(projectId, option)}
                                searchFn={searchProjects}
                                initialOptions={aopProjectInitialOptions}
                                placeholder="Search or select project..."
                                searchPlaceholder="Type to search"
                                emptyStateText="No projects found"
                                minQueryLength={0}
                                autoFocusSearch={false}
                                disabled={isEditMode}
                                aria-invalid={!!errors.aop_project_id}
                            />
                        )}
                    </div>

                    {/* Proposal Name - required for both */}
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
                                onBlur={() => handleFieldBlur('name')}
                                placeholder="Enter proposal name"
                                required
                                className="h-8 text-xs px-2"
                                aria-invalid={!!errors.name}
                            />
                        </AutofillFieldGroup>
                    </div>

                    {/* Unbudgeted type: Fresh vs Cross Utilization - only when category=unbudgeted */}
                    {formData.category === 'unbudgeted' && (
                        <div className="col-span-2">
                            <label className="block text-xs font-medium text-foreground mb-1">Unbudgeted Type</label>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="unbudgeted_type"
                                        checked={!formData.cross_util_type || formData.cross_util_type === 'none'}
                                        onChange={() => {
                                            setValue('cross_util_type', 'none');
                                            setValue('cross_util_initiator_selections', []);  // Fresh: clear cross-util selections
                                        }}
                                        className="h-4 w-4"
                                    />
                                    <span className="text-sm">Fresh (new budget)</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="unbudgeted_type"
                                        checked={formData.cross_util_type === 'internal' || formData.cross_util_type === 'external'}
                                        onChange={() => {
                                            setValue('cross_util_type', 'internal');
                                        }}
                                        className="h-4 w-4"
                                    />
                                    <span className="text-sm">Cross Utilization (reallocate from existing)</span>
                                </label>
                            </div>
                        </div>
                    )}

                    {/* Total Budget - Show total across all years for Budgeted category */}
                    {formData.category === 'budgeted' && projectBudgetInfo && (
                        <div>
                            <label className="block text-xs font-medium text-foreground mb-1">
                                Total Budget (All Years)
                            </label>
                            <Input
                                type="text"
                                value={projectBudgetInfo.total_budget_display || '—'}
                                readOnly
                                className="h-7 text-xs px-2 py-1 bg-muted"
                            />
                        </div>
                    )}

                    {/* Planned Budget - Show fiscal year specific for Budgeted category */}
                    {formData.category === 'budgeted' && projectBudgetInfo && (
                        <div>
                            <label className="block text-xs font-medium text-foreground mb-1">
                                {projectBudgetInfo.current_fiscal_year 
                                    ? `Planned Budget (FY${projectBudgetInfo.current_fiscal_year})` 
                                    : 'Planned Budget'}
                            </label>
                            <Input
                                type="text"
                                value={projectBudgetInfo.current_year.planned_display}
                                readOnly
                                className="h-7 text-xs px-2 py-1 bg-muted"
                            />
                        </div>
                    )}

                    {/* Total Committed (Allocated + Reserved) - Show how much is tied up */}
                    {formData.category === 'budgeted' && projectBudgetInfo && (
                        <div>
                            <label className="block text-xs font-medium text-foreground mb-1">
                                {projectBudgetInfo.current_fiscal_year 
                                    ? `Total Committed (FY${projectBudgetInfo.current_fiscal_year})` 
                                    : 'Total Committed'}
                            </label>
                            <Input
                                type="text"
                                value={projectBudgetInfo.current_year.committed_display}
                                readOnly
                                className="h-7 text-xs px-2 py-1 bg-muted"
                                title="Allocated (approved proposals) + Reserved (pending proposals)"
                            />
                        </div>
                    )}

                    {/* Budget Available - Show fiscal year specific when Budgeted is selected */}
                    {formData.category === 'budgeted' && projectBudgetInfo && (
                        <div>
                            <label className="block text-xs font-medium text-foreground mb-1">
                                {projectBudgetInfo.current_fiscal_year 
                                    ? `Budget Available (FY${projectBudgetInfo.current_fiscal_year})` 
                                    : 'Budget Available'}
                            </label>
                            <Input
                                type="text"
                                value={projectBudgetInfo.current_year.available_display}
                                readOnly
                                className="h-7 text-xs px-2 py-1 bg-muted"
                            />
                        </div>
                    )}

                    {/* Budget Requested */}
                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            {`${formatAmountLabel('Budget Requested')}*`}
                        </label>
                        <Input
                            type="text"
                            inputMode="decimal"
                            placeholder={formatAmountPlaceholder()}
                            value={typeof formData.amount === 'number' && Number.isFinite(formData.amount) ? formData.amount : ''}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (value === '') {
                                    setValue('amount', undefined, { shouldDirty: true });
                                    return;
                                }
                                // Allow digits, one decimal point, and partial input like "12."
                                if (!/^\d*\.?\d*$/.test(value)) return;
                                const numValue = parseFloat(value);
                                setValue('amount', Number.isNaN(numValue) ? undefined : numValue, { shouldDirty: true });
                            }}
                            onBlur={(e) => {
                                const value = e.target.value;
                                if (value === '') {
                                    setValue('amount', undefined, { shouldDirty: true });
                                } else {
                                    const numValue = parseFloat(value);
                                    if (!Number.isNaN(numValue) && numValue >= 0) {
                                        setValue('amount', numValue, { shouldDirty: true });
                                    }
                                }
                                handleFieldBlur('amount');
                            }}
                            required
                            className="h-7 text-xs px-2 py-1"
                            aria-invalid={!!errors.amount}
                        />
                        {/* Amount in Words */}
                        {formData.amount && formData.amount > 0 && (
                            <p className="text-xs text-muted-foreground mt-1 italic">
                                {numberToWords(formData.amount)}
                            </p>
                        )}
                    </div>

                    {/* Budget Check - Calculated in UI from project budget data */}
                    {/* Show if there's a shortfall OR if cross_util_type is already set (edit mode) */}
                    {/* Only editable in draft status */}
                    {((effectiveBudgetCheck && !effectiveBudgetCheck.has_sufficient) || (formData.cross_util_type && formData.cross_util_type !== 'none')) && (
                        <div className="col-span-2">
                            {!isDraftStatus && formData.cross_util_type && formData.cross_util_type !== 'none' ? (
                                <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                                    <p className="text-sm font-medium text-blue-900">
                                        Cross-Utilization: {formData.cross_util_type === 'internal' ? 'Internal (Same Department)' : 'External (Other Departments)'}
                                    </p>
                                    <p className="text-xs text-blue-700 mt-1">
                                        Cross-utilization type cannot be changed after submission
                                    </p>
                                </div>
                            ) : effectiveBudgetCheck && !effectiveBudgetCheck.has_sufficient ? (
                                <BudgetShortfallAlert
                                    availableBudget={effectiveBudgetCheck.available}
                                    availableBudgetDisplay={effectiveBudgetCheck.available_display || '₹0'}
                                    requestedAmount={effectiveBudgetCheck.required}
                                    requestedAmountDisplay={effectiveBudgetCheck.required_display || '₹0'}
                                    shortfall={effectiveBudgetCheck.shortfall}
                                    shortfallDisplay={effectiveBudgetCheck.shortfall_display || '₹0'}
                                    crossUtilType={formData.cross_util_type || 'none'}
                                    onCrossUtilTypeChange={(type) => setValue('cross_util_type', type)}
                                    onInternalSelected={() => setShowInternalDialog(true)}
                                    departmentId={formData.department_id}
                                />
                            ) : formData.category === 'unbudgeted' && formData.cross_util_type && formData.cross_util_type !== 'none' ? (
                                <div className="p-4 bg-muted/50 border rounded-md space-y-2">
                                    <p className="text-xs font-medium text-foreground">Cross-utilization type</p>
                                    <div className="flex gap-4">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="unbudgeted_cross_util_type"
                                                checked={formData.cross_util_type === 'internal'}
                                                onChange={() => setValue('cross_util_type', 'internal')}
                                                className="h-4 w-4"
                                            />
                                            <span className="text-sm">Internal (Same Department)</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="unbudgeted_cross_util_type"
                                                checked={formData.cross_util_type === 'external'}
                                                onChange={() => setValue('cross_util_type', 'external')}
                                                className="h-4 w-4"
                                            />
                                            <span className="text-sm">External (Other Departments)</span>
                                        </label>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    )}

                    {/* Internal Cross-Util - Show selections summary */}
                    {formData.cross_util_type === 'internal' && (
                        <div className="col-span-2">
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-md space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-blue-900">
                                        Internal Cross-Utilization
                                    </h3>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowInternalDialog(true)}
                                        className="h-8 text-xs"
                                    >
                                        {formData.cross_util_initiator_selections && formData.cross_util_initiator_selections.length > 0 ? 'Edit Selections' : 'Select Projects'}
                                    </Button>
                                </div>

                                {formData.cross_util_initiator_selections && formData.cross_util_initiator_selections.length > 0 ? (
                                    <div className="space-y-2">
                                        <p className="text-xs text-blue-700">
                                            ✓ {formData.cross_util_initiator_selections.length} project(s) selected
                                        </p>
                                        <div className="space-y-1">
                                            {formData.cross_util_initiator_selections.map((sel: any, idx: number) => {
                                                // Amount is in currency units (e.g., 1.2 Lacs), format for display
                                                const displayAmount = typeof sel.amount === 'number' ? sel.amount : parseFloat(sel.amount || '0');
                                                return (
                                                    <div key={idx} className="flex items-center justify-between text-xs bg-white rounded px-2 py-1.5">
                                                        <span className="text-blue-900 font-medium">{sel.project_name}</span>
                                                        <span className="text-blue-700 font-semibold">
                                                            ₹{displayAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })} L
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        <div className="pt-2 border-t border-blue-200">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-blue-800 font-medium">Total:</span>
                                                <span className="text-blue-900 font-bold">
                                                    ₹{formData.cross_util_initiator_selections.reduce((sum: number, s: any) => {
                                                        const amount = typeof s.amount === 'number' ? s.amount : parseFloat(s.amount || '0');
                                                        return sum + amount;
                                                    }, 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })} L
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-xs text-blue-700">
                                        Click &quot;Select Projects&quot; to choose budget sources from your department
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                </div>

                <div ref={proposalDetailsRef} className='grid grid-cols-1 md:grid-cols-2 gap-3'>

                    {/* Project Manager */}
                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            Project Manager
                        </label>
                        <AsyncSelect
                            value={formData.pm_name || ''}
                            selectedOption={selectedPMOption}
                            onValueChange={(userId, option) => {
                                if (option) {
                                    setSelectedPMOption(option);
                                    // Store the user's name in pm_name field (backend expects name)
                                    const userName = (option as any).meta?.name || option.label;
                                    setValue('pm_name', userName);
                                } else {
                                    setSelectedPMOption(null);
                                    setValue('pm_name', '');
                                }
                            }}
                            searchFn={searchUsers}
                            placeholder="Search for project manager..."
                            searchPlaceholder="Type to search users"
                            minQueryLength={0}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            Proposal Number
                        </label>
                        <div
                            className="flex h-7 min-w-0 items-center rounded-md border border-input bg-muted px-2 py-1 text-xs text-foreground cursor-default"
                        >
                            {formData.proposal_no || 'Leave blank for auto-generation'}
                        </div>
                    </div>

                    <AutofillFieldGroup
                        fieldKey="payback_roi"
                        label="Expected ROI (%)"
                        autofillData={autofillFieldData.payback_roi}
                        actionCallback={handleAutofillAction}
                        disabled={isAutofilling}
                    >
                        <AutoResizeTextarea
                            value={formData.payback_roi || ''}
                            onChange={(e) => updateFormData({ payback_roi: e.target.value })}
                            placeholder="e.g., 15% over 2 years"
                            rows={2}
                            className="text-xs px-2 py-1 min-h-[50px]"
                        />
                    </AutofillFieldGroup>

                    <AutofillFieldGroup
                        fieldKey="justification"
                        label="Business Justification *"
                        autofillData={autofillFieldData.justification}
                        actionCallback={handleAutofillAction}
                        disabled={isAutofilling}
                    >
                        <AutoResizeTextarea
                            value={formData.justification}
                            onChange={(e) => updateFormData({ justification: e.target.value })}
                            onBlur={() => handleFieldBlur('justification')}
                            placeholder="Explain business need, strategic alignment, and risk mitigation"
                            rows={2}
                            required
                            className="text-xs px-2 py-1 min-h-[50px]"
                            aria-invalid={!!errors.justification}
                        />
                    </AutofillFieldGroup>
                    <AutofillFieldGroup
                        fieldKey="description"
                        label="Description *"
                        autofillData={autofillFieldData.description}
                        actionCallback={handleAutofillAction}
                        disabled={isAutofilling}
                    >
                        <AutoResizeTextarea
                            value={formData.description}
                            onChange={(e) => updateFormData({ description: e.target.value })}
                            onBlur={() => handleFieldBlur('description')}
                            placeholder="Describe the proposal in detail"
                            rows={2}
                            required
                            className="text-xs px-2 py-1 min-h-[50px]"
                            aria-invalid={!!errors.description}
                        />
                    </AutofillFieldGroup>

                    <AutofillFieldGroup
                        fieldKey="cost_breakdown"
                        label="Cost Breakdown"
                        autofillData={autofillFieldData.cost_breakdown}
                        actionCallback={handleAutofillAction}
                        disabled={isAutofilling}
                    >
                        <AutoResizeTextarea
                            value={formData.cost_breakdown}
                            onChange={(e) => updateFormData({ cost_breakdown: e.target.value })}
                            placeholder="Hardware, Software, service costs"
                            rows={2}
                            className="text-xs px-2 py-1 min-h-[50px]"
                        />
                    </AutofillFieldGroup>

                    {/* Proposed Start Date */}
                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            {`${formatDateLabel('Proposed Start Date')}*`}
                        </label>
                        <Input
                            type="date"
                            value={formData.proposed_start_date || ''}
                            onChange={(e) => setValue('proposed_start_date', e.target.value)}
                            onBlur={() => handleFieldBlur('proposed_start_date')}
                            required
                            className="h-7 text-xs px-2 py-1"
                            aria-invalid={!!errors.proposed_start_date}
                        />
                    </div>

                    {/* Proposed End Date */}
                    <div>
                        <label className="block text-xs font-medium text-foreground mb-1">
                            {`${formatDateLabel('Proposed End Date')}*`}
                        </label>
                        <Input
                            type="date"
                            value={formData.proposed_end_date || ''}
                            onChange={(e) => setValue('proposed_end_date', e.target.value)}
                            onBlur={() => handleFieldBlur('proposed_end_date')}
                            required
                            className="h-7 text-xs px-2 py-1"
                            aria-invalid={!!errors.proposed_end_date}
                        />
                    </div>

                </div>

                {/* Linear-style footer with buttons */}
                <div className="flex items-center justify-end gap-2 pt-4 border-t">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={isLoading}
                        className="h-9 text-sm"
                        onClick={() => {
                            if (onCancel) {
                                onCancel();
                            } else {
                                resetFormData();
                            }
                        }}
                    >
                        Cancel
                    </Button>
                    {!isEditMode ? (
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={isLoading || workflowError || !isMandatoryFieldsFilled || !isValid}
                                className="h-9 text-sm"
                                onClick={handleSaveAsDraft}
                                title={
                                    workflowError
                                        ? "Please configure the workflow before saving"
                                        : !isMandatoryFieldsFilled || !isValid
                                            ? "Please fill all mandatory fields (Name, Amount, Description, Justification)"
                                            : undefined
                                }
                            >
                                Save as Draft
                            </Button>
                            <Button
                                type="submit"
                                disabled={isLoading || isLoadingProposal || workflowError || !isMandatoryFieldsFilled || !isValid}
                                className="h-9 text-sm"
                                title={
                                    workflowError
                                        ? "Please configure the workflow before submitting"
                                        : !isMandatoryFieldsFilled || !isValid
                                            ? "Please fill all mandatory fields (Name, Amount, Description, Justification)"
                                            : undefined
                                }
                            >
                                Submit
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                type="submit"
                                variant="outline"
                                disabled={isLoading || isLoadingProposal || !isMandatoryFieldsFilled || !isValid}
                                className="h-9 text-sm"
                                title={
                                    !isMandatoryFieldsFilled || !isValid
                                        ? "Please fill all mandatory fields (Name, Amount, Description, Justification)"
                                        : "Save changes to proposal (does not submit for approval)"
                                }
                            >
                                Update
                            </Button>
                            {/* Only show "Submit for Approval" button if proposal is in draft status */}
                            {existingProposal?.status === 'draft' && (
                                <Button
                                    type="button"
                                    disabled={isLoading || workflowError || !isMandatoryFieldsFilled || !isValid}
                                    className="h-9 text-sm"
                                    onClick={handleSubmitForApproval}
                                    title={
                                        workflowError
                                            ? "Please configure the workflow before submitting"
                                            : !isMandatoryFieldsFilled || !isValid
                                                ? "Please fill all mandatory fields (Name, Amount, Description, Justification)"
                                                : "Update and submit proposal for approval workflow"
                                    }
                                >
                                    Submit for Approval
                                </Button>
                            )}
                        </>
                    )}
                </div>
            </form>

            {/* Internal Cross-Util Dialog */}
            <InternalCrossUtilDialog
                isOpen={showInternalDialog}
                onClose={() => setShowInternalDialog(false)}
                departmentId={formData.department_id || ''}
                fiscalYear={currentFiscalYear ?? projectBudgetInfo?.current_fiscal_year ?? new Date().getFullYear()}
                excludeProjectId={formData.aop_project_id}
                shortfallAmount={internalCrossUtilShortfallRupees}
                initialSelections={formData.cross_util_initiator_selections || []}
                onConfirm={(selections) => {
                    setValue('cross_util_initiator_selections', selections);
                    setShowInternalDialog(false);
                }}
            />

            {/* Smart Autofill Dialog */}
            <Dialog open={showAutofillDialog} onOpenChange={handleAutofillDialogClose}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-primary" />
                            Smart Autofill
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        {/* Inline Tip */}
                        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 rounded-md p-2">
                            <span className="text-sm">💡</span>
                            <p>Upload documents to automatically extract proposal details using AI</p>
                        </div>

                        {/* File Upload */}
                        <div>
                            <label className="block text-xs font-medium text-foreground mb-2">
                                Upload Documents
                            </label>
                            <FileUpload
                                onFilesSelected={handleFilesSelected}
                                onFileRemove={handleFileRemove}
                                maxFiles={20}
                                maxFileSize={PROPOSAL_MAX_FILE_SIZE_BYTES}
                                multiple={true}
                                acceptedFileTypes={['.pdf', '.doc', '.docx', '.txt', '.md', '.xls', '.xlsx', '.ppt', '.pptx']}
                            />
                        </div>

                        {/* Context Textarea */}
                        <div>
                            <label className="block text-xs font-medium text-foreground mb-2">
                                Additional Context (Optional)
                            </label>
                            <Textarea
                                value={formData.autofill_context || ''}
                                onChange={(e) => updateFormData({ autofill_context: e.target.value })}
                                placeholder="Provide any additional context to help extract relevant information"
                                className="text-xs min-h-[80px] resize-none"
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleAutofillDialogClose(false)}
                            disabled={autofillBusy}
                            className="h-8 text-xs"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={() => {
                                startAutoFill();
                                handleAutofillDialogClose(false);
                            }}
                            disabled={isLoading || autofillBusy || !formData.files || formData.files.length === 0}
                            size="sm"
                            className="h-8 text-xs"
                        >
                            {autofillBusy ? (
                                <>
                                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                    Extracting...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="h-3 w-3 mr-1" />
                                    Extract & Fill
                                </>
                            )}
                        </Button>
                        {autofillBusy && (
                            <div className="flex items-center text-xs text-muted-foreground">
                                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                Running autofill...
                            </div>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

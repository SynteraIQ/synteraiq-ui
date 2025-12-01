import { ApprovalActions } from "@/src/features/playbooks/capex/approvals/model/types";
import { useFetchAvailableProjects } from "@/src/features/playbooks/capex/cross-utilization/api/useFetchAvailableProjects";
import { ProposalStatus } from "@/src/features/playbooks/capex/proposals/model/types";
import { ProposalButton } from "@/src/features/playbooks/capex/proposals/ui/ProposalButton";
import { ApprovalWithProjectsDialog } from "@/src/features/playbooks/capex/workflow/ui/dialogs/ApprovalWithProjectsDialog";
import { ApprovalNoteDialog } from "@/src/features/playbooks/capex/workflow/ui/dialogs/ApprovalNoteDialog";
import { useCurrencySymbol } from "@/src/features/platform/account/hooks/useAccountSettings";
import { extractStringField } from "@/src/features/platform/workflow/utils/workflow-progress-utils";
import { Badge, Button, Loading, beautifyText, cn } from "@synteraiq/design-system";
import { AlertCircle, AlertTriangle, CalendarClock, Clock, ExternalLink, UserCheck, XCircle } from "lucide-react";
import { useRouter } from 'next/navigation';
import React, { useMemo, useState } from "react";
import { useFetchWorkflowSteps } from "../api/useFetchWorkflowStatus";
import { WorkflowStatusStyle, WorkflowStep } from "../model/types";
import { buildFormattedWorkflowSteps } from "../utils/step-utils";
import { getWorkflowStyle } from "../utils/style";
import { WorkflowBadge } from "./WorkflowBadge";
import { useAmountFieldLabels } from "@/src/hooks/useAmountFieldLabels";
import { useTimeFieldLabel } from "@/src/hooks/useTimeFieldLabel";

const DISPLAY_UNIT_LAKHS = ['L', 'LAC', 'LACS', 'LAKHS', 'LAKH'];
const DISPLAY_UNIT_CRORES = ['CR', 'CRORE', 'CRORES'];

const convertAbsToDisplay = (amountAbs?: number, unit?: string) => {
    if (amountAbs === undefined || amountAbs === null) {
        return 0;
    }
    const normalized = (unit || 'LACS').toUpperCase();
    if (DISPLAY_UNIT_LAKHS.includes(normalized)) {
        return amountAbs / 100000;
    }
    if (DISPLAY_UNIT_CRORES.includes(normalized)) {
        return amountAbs / 10000000;
    }
    return amountAbs;
};

function StepIcon({ status, styleOverride }: { status: string; styleOverride?: WorkflowStatusStyle }) {
    const style = getWorkflowStyle(status, styleOverride);

    return (
        <div className={cn("w-6 h-6 rounded-full flex items-center justify-center", style.textColor, style.bg)}>
            {React.cloneElement(style.icon, { className: "w-3.5 h-3.5" })}
        </div>
    );
}

// Selected approval context for workflow actions
interface SelectedApprovalContext {
    id?: string;
    workflow_run_id?: string;
    step_id?: string;
    [key: string]: unknown;
}

interface WorkflowVerticalStepsPanelProps {
    workflowInstanceId?: string | null;
    // Optional approval context (only provided on approvals pages)
    selectedApproval?: SelectedApprovalContext;
    onApprovalAction?: (approval: SelectedApprovalContext, action: string) => void;
    isApprovalsLoading?: boolean;
}

export const WorkflowVerticalStepsPanel = ({
    workflowInstanceId,
    selectedApproval,
    onApprovalAction,
    isApprovalsLoading = false
}: WorkflowVerticalStepsPanelProps) => {
    const router = useRouter();
    const currencySymbol = useCurrencySymbol();
    const { formatAmountLabel } = useAmountFieldLabels();
    const { formatTimeLabel } = useTimeFieldLabel();
    const { data: workflowResponse, isLoading, error } = useFetchWorkflowSteps(workflowInstanceId);

    // State for cross-util approval dialog
    const [showProjectsDialog, setShowProjectsDialog] = useState(false);
    const [projectsDialogData, setProjectsDialogData] = useState<{
        step: WorkflowStep;
        approval: SelectedApprovalContext;
    } | null>(null);

    // State for approval note dialog
    const [showApprovalNoteDialog, setShowApprovalNoteDialog] = useState(false);
    const [approvalNoteDialogData, setApprovalNoteDialogData] = useState<{
        step: WorkflowStep;
        approval: SelectedApprovalContext;
    } | null>(null);

    const steps: WorkflowStep[] = useMemo(() => {
        return buildFormattedWorkflowSteps(
            workflowResponse?.steps,
            undefined, // status
            workflowResponse?.users_map // Pass users_map for assignment resolution
        ) || [];
    }, [workflowResponse?.steps, workflowResponse?.users_map]);

    // Group steps by parent_group_id for nested display
    const groupedSteps = useMemo(() => {
        const topLevel: WorkflowStep[] = [];
        const childrenByParent = new Map<string, WorkflowStep[]>();
        
        steps.forEach(step => {
            // Get parent_group_id from step data (directly on step object from API)
            const parentId = step.parent_group_id;
            
            if (parentId) {
                if (!childrenByParent.has(parentId)) {
                    childrenByParent.set(parentId, []);
                }
                childrenByParent.get(parentId)!.push(step);
            } else {
                topLevel.push(step);
            }
        });
        
        // Debug logging
        if (childrenByParent.size > 0) {
            console.log('🔍 [WorkflowSteps] Found children by parent:', 
                Array.from(childrenByParent.entries()).map(([pid, children]) => ({
                    parentId: pid,
                    childCount: children.length,
                    childNames: children.map(c => c.step_name)
                }))
            );
            console.log('🔍 [WorkflowSteps] Top-level steps:', 
                topLevel.map(s => ({
                    name: s.step_name,
                    step_type: s.step_type,
                    step_definition_id: s.step_definition_id,
                    step_id: s.step_id,
                    id: s.id
                }))
            );
        }
        
        // Build ordered list with children nested under their parents
        const result: Array<WorkflowStep | { parent: WorkflowStep; children: WorkflowStep[] }> = [];
        
        topLevel.forEach(step => {
            // Match using step_definition_id (which matches parent_group_id) or fallback to step_id/id
            const parentId = step.step_definition_id || step.step_id || step.id || '';
            
            // Debug logging for matching
            if (step.step_type === 'approval_chain') {
                console.log('🔍 [WorkflowSteps] Checking approval_chain:', {
                    name: step.step_name,
                    step_type: step.step_type,
                    step_definition_id: step.step_definition_id,
                    step_id: step.step_id,
                    id: step.id,
                    parentId: parentId,
                    hasChildren: childrenByParent.has(parentId),
                    childrenCount: childrenByParent.get(parentId)?.length || 0,
                    allParentIds: Array.from(childrenByParent.keys())
                });
            }
            
            // If this is an approval_chain with children, add as grouped parent (not as regular step)
            if (step.step_type === 'approval_chain' && childrenByParent.has(parentId)) {
                result.push({
                    parent: step,
                    children: childrenByParent.get(parentId)!
                });
            } else {
                // Regular step (no children) - add as-is
                result.push(step);
            }
        });
        
        console.log('🔍 [WorkflowSteps] Final grouped result:', {
            total: result.length,
            grouped: result.filter(r => 'parent' in r).length,
            regular: result.filter(r => !('parent' in r)).length
        });
        
        return result;
    }, [steps]);

    const resolveAmountDisplay = (step: WorkflowStep): string | undefined => {
        const metadata = step.context?.metadata || step.metadata || {};
        if (metadata.amount_display) {
            return metadata.amount_display as string;
        }
        if (typeof metadata.amount_display_value === 'number') {
            return `${currencySymbol}${Number(metadata.amount_display_value).toLocaleString('en-IN')}`;
        }
        if (step.amount_display) {
            return step.amount_display;
        }
        if (typeof step.amount === 'number') {
            return `${currencySymbol}${step.amount.toLocaleString('en-IN')}`;
        }
        if (typeof step.context?.amount === 'number') {
            return `${currencySymbol}${step.context.amount.toLocaleString('en-IN')}`;
        }
        if (typeof metadata.amount === 'string') {
            return metadata.amount;
        }
        return step.context?.amount as string | undefined ?? step.amount as string | undefined;
    };

    const deriveDisplayAmount = (displayValue?: number, absValue?: number, unit?: string) => {
        if (displayValue !== undefined && displayValue !== null) {
            return Number(displayValue);
        }
        if (absValue !== undefined && absValue !== null) {
            return convertAbsToDisplay(Number(absValue), unit);
        }
        return 0;
    };


    const projectsDialogMetadata = projectsDialogData?.step.context?.metadata;
    const projectsDialogCurrencyUnit = projectsDialogMetadata
        ? (projectsDialogMetadata.amount_display_unit || projectsDialogMetadata.proposal_currency || 'LACS')
        : 'LACS';
    const projectsDialogShortfall = projectsDialogMetadata
        ? deriveDisplayAmount(
            projectsDialogMetadata.shortfall_amount_display ?? projectsDialogMetadata.shortfall_amount,
            projectsDialogMetadata.shortfall_amount_abs,
            projectsDialogCurrencyUnit
        )
        : 0;
    // Use current_selections as single source of truth, fallback to initiator_selections for backward compatibility
    const projectsDialogInitiatorSelections = projectsDialogMetadata
        ? (projectsDialogMetadata.current_selections || projectsDialogMetadata.initiator_selections || []).map((selection: any) => ({
            ...selection,
            amount: deriveDisplayAmount(
                selection.amount_display ?? selection.amount,
                selection.amount_abs,
                projectsDialogCurrencyUnit
            ),
        }))
        : [];

    // Fetch available projects for cross-util allocation
    // This fetches projects HOD can allocate from for the cross-util approval
    const { data: availableProjects, isLoading: isLoadingProjects } = useFetchAvailableProjects({
        filters: {
            department_id: projectsDialogMetadata?.department_id,
            // Dynamic fallback: Indian fiscal year ends in March (Apr-Dec = next year, Jan-Mar = current year)
            fiscal_year: projectsDialogMetadata?.fiscal_year || (() => { const now = new Date(); return now.getMonth() >= 3 ? now.getFullYear() + 1 : now.getFullYear(); })(),
            min_available: 0
        },
        enabled: showProjectsDialog && !!projectsDialogMetadata?.can_edit_allocations
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loading />
            </div>
        );
    }

    if (error) {
        const errorMessage = (error as Error).message;
        if (errorMessage.includes('not found')) {
            return (
                <div className="text-muted-foreground text-xs space-y-1">
                    <p>Workflow not yet created</p>
                    <p className="text-xs opacity-60">Submit the proposal to start approval workflow</p>
                </div>
            );
        }
        return (
            <p className="text-muted-foreground text-xs">Unable to load workflow status</p>
        );
    }

    if (!workflowInstanceId) {
        return (
            <div className="text-muted-foreground text-xs space-y-1">
                <p>Workflow not yet created</p>
                <p className="text-xs opacity-60">Submit the proposal to start approval workflow</p>
            </div>
        );
    }

    if (!steps || steps.length === 0) {
        return (
            <div className="text-muted-foreground text-xs space-y-1">
                <p>Workflow steps loading...</p>
                <p className="text-xs opacity-60">Please wait while we fetch the workflow details</p>
            </div>
        );
    }

    const ListItem = ({ label, children }: { label: string, children: React.ReactNode }) => {
        // Ensure children is not an object that would cause rendering issues
        let safeChildren = children;
        if (typeof children === 'object' && children !== null && !React.isValidElement(children) && !Array.isArray(children)) {
            safeChildren = extractStringField(children as any);
        }

        return (
            <span className="text-xs inline-flex items-center gap-1 whitespace-nowrap">
                <span className="text-muted-foreground">{label}:</span>
                <span className="font-medium">{safeChildren || '-'}</span>
            </span>
        );
    }

    const getSLAStatusColor = (status?: string) => {
        switch (status) {
            case 'on_track': return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950';
            case 'at_risk': return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950';
            case 'breached': return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950';
            default: return 'text-muted-foreground';
        }
    }

    // Calculate parent status from children
    const getParentStatus = (children: WorkflowStep[]): string => {
        const statuses = children.map(c => c.status);
        if (statuses.every(s => s === 'completed' || s === 'approved')) {
            return 'completed';
        }
        if (statuses.some(s => s === 'failed' || s === 'rejected')) {
            return 'failed';
        }
        if (statuses.some(s => s === 'running' || s === 'waiting' || s === 'pending')) {
            return 'running';
        }
        return 'pending';
    };

    // Get parent status display text
    const getParentStatusText = (parent: WorkflowStep, children: WorkflowStep[]): string => {
        const completed = children.filter(c => 
            c.status === 'completed' || c.status === 'approved'
        ).length;
        const total = children.length;
        const status = getParentStatus(children);
        const statusDisplay = status === 'completed' ? 'Completed' : 
                            status === 'running' ? 'Running' : 
                            status === 'failed' ? 'Failed' : 'Pending';
        return `${statusDisplay} (${completed}/${total} children completed)`;
    };

    // Render a single step item
    const renderStepItem = (step: WorkflowStep, index: number, isChild: boolean = false, totalSteps: number = 0, showConnector: boolean = true) => {
        const stepAmountDisplay = resolveAmountDisplay(step);
        const isTriggerStep = step.is_trigger_step || step.step_type === 'trigger';
        const style = getWorkflowStyle(step.status, step.status_style);
        const connectorColor = style.dot ?? style.bg;
        const stepTitle = isTriggerStep ? 'Proposal Submitted' : (step.step_name || 'Workflow Step');
        const submittedByName = step.submitted_by_name || workflowResponse?.submitter_name;
        const submittedAtDisplay = step.submitted_at_display || step.completed_at_display || step.assigned_on_display;
        const assignedToDisplay = step.assignment?.type === 'business_role'
            ? step.assignment?.role_name || step.assignment?.role_code || step.assigned_to
            : step.assigned_to;
        const isPlaceholderChain = Boolean(step.context?.metadata?.placeholder);
        const placeholderPhase = step.context?.metadata?.phase;
        const placeholderReason = step.context?.metadata?.reason;

        return (
            <div key={`${step.step_id || step.id || index}-${isChild ? 'child' : 'parent'}`} className={cn("relative", isChild && "ml-4")}>
                {/* Connector Line */}
                {showConnector && index < totalSteps - 1 && (
                    <div
                        className={cn(
                            "absolute left-[10.5px] top-6 w-0.5 h-[calc(100%-0.5rem)]",
                            connectorColor,
                        )}
                    />
                )}

                {/* Step Item */}
                <div className={cn("flex gap-3 pb-6", isChild && "border-l-2 border-muted pl-2")}>
                                {/* Icon */}
                                <div className="flex-shrink-0 mt-0.5">
                                    <StepIcon status={step.status} styleOverride={step.status_style} />
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0 space-y-2">
                                    {/* Step Name */}
                                    <div className="flex items-start justify-between">
                                        <p className="text-md font-medium text-foreground">
                                            {stepTitle}
                                        </p>

                                        {/* Due Date and Overdue Indicator */}
                                        {step.due_date && (
                                            <div className="flex items-center gap-1 ml-2">
                                                {step.is_overdue ? (
                                                    <Badge className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-xs">
                                                        <AlertCircle className="h-3 w-3 mr-1" />
                                                        Overdue
                                                    </Badge>
                                                ) : (
                                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                        <CalendarClock className="h-3 w-3" />
                                                        <span>Due: {step.due_date_display || '-'}</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {isPlaceholderChain && (
                                        <div className="text-xs text-muted-foreground">
                                            {placeholderPhase && (
                                                <span className="font-medium">
                                                    {beautifyText(placeholderPhase)}
                                                </span>
                                            )}
                                            {placeholderReason && (
                                                <span className={placeholderPhase ? "ml-2" : ""}>
                                                    {placeholderReason}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {/* Key Step Information */}
                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                                        {isTriggerStep ? (
                                            <>
                                               
                                                <ListItem label="Submitted On">
                                                    {submittedAtDisplay || '-'}
                                                </ListItem>
                                            </>
                                        ) : (
                                            <>
                                                {/* 1. Assignment Type */}
                                                {step.assignment_type && (
                                                    <ListItem label="Assignment Type">
                                                        <Badge variant="outline" className="text-xs">
                                                            {step.assignment_type === 'user' && '👤 User'}
                                                            {step.assignment_type === 'business_role' && '💼 Business Role'}
                                                            {step.assignment_type === 'role' && '🔑 Platform Role'}
                                                            {step.assignment_type === 'dynamic' && '⚡ Dynamic'}
                                                            {step.assignment_type === 'none' && '🤖 System'}
                                                        </Badge>
                                                    </ListItem>
                                                )}

                                                {/* 2. Assigned To */}
                                                {assignedToDisplay && (
                                                    <ListItem label="Assigned To">
                                                        <span className="font-medium">{assignedToDisplay}</span>
                                                    </ListItem>
                                                )}

                                                {/* 3. Performed By (for completed automation/system steps only - not approval steps) */}
                                                {step.status === 'completed' && step.actor_id && step.step_type !== 'approval' && (
                                                    <ListItem label="Performed By">
                                                        <div className="flex items-center gap-1">
                                                            <UserCheck className="h-3 w-3 text-green-600" />
                                                            <span>{workflowResponse?.users_map?.[step.actor_id]?.name || 'Unknown'}</span>
                                                        </div>
                                                    </ListItem>
                                                )}

                                                {/* 4. Step Type */}
                                                <ListItem label="Step Type">
                                                    <Badge variant="secondary" className="text-xs">
                                                        {step.step_type === 'trigger' && '🚀 Trigger'}
                                                        {step.step_type === 'approval' && '✅ Approval'}
                                                        {step.step_type === 'automation' && '⚙️ Automation'}
                                                        {step.step_type === 'conditional' && '🔀 Conditional'}
                                                        {!['trigger', 'approval', 'automation', 'conditional'].includes(step.step_type || '') && step.step_type}
                                                    </Badge>
                                                </ListItem>
                                            </>
                                        )}
                                    </div>

                                    {/* Completion Progress */}
                                    {!isTriggerStep && step.completion_percentage !== undefined && step.completion_percentage > 0 && step.status === 'running' && (
                                        <div className="space-y-1">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-muted-foreground">Progress</span>
                                                <span className="font-medium">{step.completion_percentage}%</span>
                                            </div>
                                            <div className="w-full bg-muted rounded-full h-1.5">
                                                <div
                                                    className="bg-primary h-1.5 rounded-full transition-all"
                                                    style={{ width: `${step.completion_percentage}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* SLA Status */}
                                    {step.sla_status && (
                                    <div className={cn("inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium", getSLAStatusColor(step.sla_status))}>
                                            {step.sla_status === 'breached' && <AlertTriangle className="h-3 w-3" />}
                                            {step.sla_status === 'at_risk' && <AlertCircle className="h-3 w-3" />}
                                            {step.sla_status === 'on_track' && <Clock className="h-3 w-3" />}
                                            {formatTimeLabel('SLA')}: {step.sla_status.replace('_', ' ')}
                                        </div>
                                    )}

                                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                                        {/* Assigned To - Display based on assignment type */}
                                        {!isTriggerStep && step.status === 'pending' && (
                                            <>
                                                {/* For business_role assignments, show only role name */}
                                                {step.assignment_type === 'business_role' && step.assignment?.role_name && (
                                                    <ListItem label="Assigned To">
                                                        <div className="font-medium text-primary">
                                                            {step.assignment.role_name}
                                                        </div>
                                                    </ListItem>
                                                )}

                                                {/* For other assignments (user, role, dynamic), show resolved names */}
                                                {step.assignment_type !== 'business_role' && step.context?.assigned_to_names && (
                                                    <ListItem label="Assigned To">
                                                        <div className="font-medium text-primary">
                                                            {Array.isArray(step.context.assigned_to_names)
                                                                ? step.context.assigned_to_names.join(', ')
                                                                : step.context.assigned_to_names}
                                                        </div>
                                                    </ListItem>
                                                )}

                                                {/* For placeholder approval_chain steps, show phase and reason */}
                                                {step.step_type === 'approval_chain' && step.context?.phase && step.context?.reason && (
                                                    <ListItem label="Status">
                                                        <div className="font-medium text-muted-foreground">
                                                            {step.context.reason} ({step.context.phase})
                                                        </div>
                                                    </ListItem>
                                                )}
                                            </>
                                        )}

                                        {/* Approval Level Order */}
                                        {!isTriggerStep && step.context?.step_config?.level_order !== undefined && (
                                            <ListItem label="Approval Level">
                                                <div className="font-medium">
                                                    Level {step.context.step_config.level_order}
                                                </div>
                                            </ListItem>
                                        )}

                                        {/* Amount (if available) */}
                                        {!isTriggerStep && stepAmountDisplay && (
                                            <ListItem label={formatAmountLabel('Amount')}>
                                                <div className="font-medium text-green-700 dark:text-green-400">
                                                    {stepAmountDisplay}
                                                </div>
                                            </ListItem>
                                        )}

                                        <ListItem label="Assigned On">
                                            {step.assigned_on_display || '-'}
                                        </ListItem>

                                        {/* Enhanced Completed/Approved By Info */}
                                        {!isTriggerStep && step.status === 'completed' && step.completed_by_name ? (
                                            <ListItem label="Approved By">
                                                <span className="flex items-center gap-1">
                                                    <UserCheck className="h-3 w-3 text-green-600 flex-shrink-0" />
                                                    <span>{step.completed_by_name}</span>
                                                </span>
                                            </ListItem>
                                        ) : !isTriggerStep && step.status === 'completed' && step.approved_by ? (
                                            <ListItem label="Approved By">
                                                <span className="flex items-center gap-1">
                                                    <UserCheck className="h-3 w-3 text-green-600 flex-shrink-0" />
                                                    <span>{extractStringField(step.approved_by)}</span>
                                                </span>
                                            </ListItem>
                                        ) : null}

                                        {/* Days Pending for active steps */}
                                        {!isTriggerStep && step.status === 'pending' && step.days_pending !== undefined && step.days_pending > 0 && (
                                            <ListItem label="Days Pending">
                                                <div className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3 text-amber-600" />
                                                    <span className="text-amber-600 font-medium">{step.days_pending}d</span>
                                                </div>
                                            </ListItem>
                                        )}

                                        {/* Rejection Reason */}
                                        {!isTriggerStep && step.status === 'failed' && step.rejection_reason && (
                                            <div className="col-span-2">
                                                <ListItem label="Rejection Reason">
                                                    <div className="flex items-start gap-1 text-red-600 dark:text-red-400">
                                                        <XCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                                        <span>{extractStringField(step.rejection_reason)}</span>
                                                    </div>
                                                </ListItem>
                                            </div>
                                        )}

                                        {/* Approval Conditions */}
                                        {step.conditions && step.conditions.length > 0 && (
                                            <div className="col-span-2">
                                                <ListItem label="Conditions">
                                                    <ul className="list-disc list-inside space-y-0.5">
                                                        {step.conditions.map((condition, idx) => (
                                                            <li key={idx} className="text-xs">
                                                                {typeof condition === 'object' ? extractStringField(condition) : condition}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </ListItem>
                                            </div>
                                        )}

                                        {/* Actions Taken */}
                                        {step.actions_taken && step.actions_taken.length > 0 && (
                                            <div className="col-span-2">
                                                <ListItem label="Actions Taken">
                                                    <ul className="list-disc list-inside space-y-0.5">
                                                        {step.actions_taken.map((action, idx) => (
                                                            <li key={idx} className="text-xs">
                                                                {typeof action === 'object' ? extractStringField(action) : action}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </ListItem>
                                            </div>
                                        )}

                                        {/* Cross-Utilization Metadata Display */}
                                        {step.context?.metadata?.is_cross_util_step && (
                                            <>
                                                <div className="col-span-2">
                                                    <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 space-y-2">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                                                            <span className="text-sm font-medium text-amber-800 dark:text-amber-200">Cross-Utilization Details</span>
                                                        </div>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                                            {(() => {
                                                                const metadata = step.context?.metadata || step.metadata || {};
                                                                return (
                                                                    <>
                                                                        {metadata.required_amount_display && (
                                                                            <ListItem label={formatAmountLabel('Required Amount')}>
                                                                                <span className="font-medium text-green-700 dark:text-green-400">
                                                                                    {metadata.required_amount_display}
                                                                                </span>
                                                                            </ListItem>
                                                                        )}
                                                                        {metadata.shortfall_amount_display && (
                                                                            <ListItem label={formatAmountLabel('Shortfall Amount')}>
                                                                                <span className="font-medium text-red-700 dark:text-red-400">
                                                                                    {metadata.shortfall_amount_display}
                                                                                </span>
                                                                            </ListItem>
                                                                        )}
                                                                        {metadata.cross_util_action && (
                                                                            <ListItem label="Action Required">
                                                                                <span className="font-medium text-blue-700 dark:text-blue-400">
                                                                                    {beautifyText(metadata.cross_util_action)}
                                                                                </span>
                                                                            </ListItem>
                                                                        )}
                                                                        {metadata.description && (
                                                                            <div className="col-span-2">
                                                                                <ListItem label="Description">
                                                                                    <span className="text-muted-foreground">
                                                                                        {metadata.description}
                                                                                    </span>
                                                                                </ListItem>
                                                                            </div>
                                                                        )}
                                                                    </>
                                                                );
                                                            })()}
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        )}

                                        {Object.entries(step.metadata || {}).map(([key, value]) => {
                                            // Skip fields that are already shown elsewhere or not useful
                                            const fieldsToSkip = [
                                                // Already displayed fields
                                                'amount',
                                                'amount_display',
                                                'amount_display_value',
                                                'role',
                                                'business_role_name',
                                                'description',
                                                'assigned_to',
                                                'assigned_to_names',
                                                // Cross-util fields (shown in dedicated section)
                                                'is_cross_util_step',
                                                'cross_util_request_id',
                                                'cross_util_action',
                                                'required_amount_display',
                                                'shortfall_amount_display',
                                                'shortfall_amount',
                                                'shortfall_amount_abs',
                                                'initiator_selections',
                                                'can_edit_allocations',
                                                // Internal/config fields
                                                'timeout_hours',
                                                'eligible_approvers',
                                                'department_id',
                                                'fiscal_year',
                                                'proposal_currency',
                                                'amount_display_unit',
                                                'placeholder',
                                                'phase',
                                                'reason'
                                            ];

                                            if (fieldsToSkip.includes(key)) return null;

                                            // Skip undefined, null, or empty values
                                            if (value === undefined || value === null || value === '') return null;

                                            // Only render primitive values, skip objects/arrays
                                            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                                                // For objects, try to extract a meaningful string value
                                                const stringValue = extractStringField(value);
                                                if (stringValue) {
                                                    return (
                                                        <ListItem key={key} label={beautifyText(key)}>
                                                            {stringValue}
                                                        </ListItem>
                                                    );
                                                }
                                                return null;
                                            }
                                            if (Array.isArray(value)) {
                                                return null; // Skip arrays for now
                                            }
                                            return (
                                                <ListItem key={key} label={beautifyText(key)}>
                                                    {String(value)}
                                                </ListItem>
                                            );
                                        })}
                                    </div>

                                    {/* Status Badge and Parallel Indicator */}
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <WorkflowBadge
                                            status={step.status}
                                            statusDisplay={step.status_display || step.status_label}
                                        />
                                        {step.is_parallel && (
                                            <Badge className="bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-xs">
                                                Parallel Approval
                                            </Badge>
                                        )}

                                        {/* Cross-Utilization Link (for HOD/SPG steps) */}
                                        {step.context?.metadata?.is_cross_util_step && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    const crossUtilRequestId = step.context?.metadata?.cross_util_request_id;
                                                    if (!crossUtilRequestId) return;

                                                    const currentPath = window.location.pathname;
                                                    const accountSlug = currentPath.split('/')[1];
                                                    const stepAction = step.context?.metadata?.cross_util_action || '';
                                                    const url = `/${accountSlug}/playbooks/capex/cross-utilization/${crossUtilRequestId}?stepAction=${stepAction}&stepId=${step.id}`;
                                                    router.push(url);
                                                }}
                                                className="h-6 px-2 text-xs text-amber-600 hover:text-amber-700 gap-1 border border-amber-200 bg-amber-50 hover:bg-amber-100"
                                                title="View cross-utilization request"
                                            >
                                                <ExternalLink className="h-3 w-3" />
                                                <span>Cross-Util #{(step.context?.metadata?.cross_util_request_id || '').slice(0, 8)}</span>
                                            </Button>
                                        )}
                                    </div>

                                    {/* Approval Actions - Show based on step status */}
                                    {step.step_type === 'approval' && selectedApproval && (
                                        <>
                                            {/* Release button - shown when step is on hold */}
                                            {step.status === 'on_hold' && step.can_approve && (
                                                <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border-2 border-amber-200 dark:border-amber-800">
                                                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-2">⏸️ On Hold - Ready to Release</p>
                                                    <div className="flex gap-2">
                                                        <ProposalButton
                                                            status={ProposalStatus.PENDING_APPROVAL}
                                                            variant="default"
                                                            className="text-xs h-8 flex-1 bg-blue-600 hover:bg-blue-700"
                                                            onClick={() => {
                                                                const approvalWithStepId = {
                                                                    ...selectedApproval,
                                                                    step_id: step.id,
                                                                    workflow_run_id: workflowInstanceId || selectedApproval.workflow_run_id
                                                                };
                                                                onApprovalAction?.(approvalWithStepId, ApprovalActions.RELEASE);
                                                            }}
                                                            disabled={isApprovalsLoading}
                                                            useIcon={true}
                                                        >
                                                            Release
                                                        </ProposalButton>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Approve/Reject/Hold buttons - shown when waiting for approval */}
                                            {(step.status === 'waiting' || step.status === 'pending') && (step.can_approve || step.can_reject) && (
                                                <div className="mt-3 p-3 bg-primary/5 rounded-lg border-2 border-primary/30">
                                                    <p className="text-xs font-semibold text-primary mb-2">⚡ Awaiting Your Approval</p>
                                                    <div className="flex gap-2">
                                                        {step.can_approve && (
                                                            <ProposalButton
                                                                size="sm"
                                                                status={ProposalStatus.APPROVED}
                                                                variant="default"
                                                                className="text-xs h-8 flex-1 bg-emerald-600 hover:bg-emerald-700"
                                                                onClick={() => {
                                                                    // Create approval object with step run UUID and workflow_run_id
                                                                    const approvalWithStepId = {
                                                                        ...selectedApproval,
                                                                        step_id: step.id,  // Use step run UUID, not step definition name
                                                                        workflow_run_id: workflowInstanceId || selectedApproval.workflow_run_id
                                                                    };

                                                                    // Check if this is cross-util HOD approval requiring project selection
                                                                    const canEditAllocations = step.context?.metadata?.can_edit_allocations;
                                                                    if (canEditAllocations) {
                                                                        // Show project selection dialog
                                                                        setProjectsDialogData({ step, approval: approvalWithStepId });
                                                                        setShowProjectsDialog(true);
                                                                    } else {
                                                                        // Show approval note dialog
                                                                        setApprovalNoteDialogData({ step, approval: approvalWithStepId });
                                                                        setShowApprovalNoteDialog(true);
                                                                    }
                                                                }}
                                                                disabled={isApprovalsLoading}
                                                                useIcon={true}
                                                            >
                                                                {step.context?.metadata?.can_edit_allocations ? 'Approve & Allocate' : 'Approve'}
                                                            </ProposalButton>
                                                        )}
                                                        {step.can_reject && (
                                                            <ProposalButton
                                                                status={ProposalStatus.REJECTED}
                                                                variant="outline"
                                                                className="text-xs h-8 flex-1 border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/20 dark:border-red-800 dark:text-red-400"
                                                                onClick={() => {
                                                                    const approvalWithStepId = {
                                                                        ...selectedApproval,
                                                                        step_id: step.id,  // Use step run UUID, not step definition name
                                                                        workflow_run_id: workflowInstanceId || selectedApproval.workflow_run_id
                                                                    };
                                                                    onApprovalAction?.(approvalWithStepId, ApprovalActions.REJECT);
                                                                }}
                                                                disabled={isApprovalsLoading}
                                                                useIcon={true}
                                                            >
                                                                Reject
                                                            </ProposalButton>
                                                        )}
                                                        {step.can_approve && (
                                                            <ProposalButton
                                                                status={ProposalStatus.ON_HOLD}
                                                                variant="outline"
                                                                className="text-xs h-8 flex-1 border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/20 dark:border-amber-800 dark:text-amber-400"
                                                                onClick={() => {
                                                                    const approvalWithStepId = {
                                                                        ...selectedApproval,
                                                                        step_id: step.step_id || step.id,
                                                                        workflow_run_id: workflowInstanceId || selectedApproval.workflow_run_id
                                                                    };
                                                                    onApprovalAction?.(approvalWithStepId, ApprovalActions.HOLD);
                                                                }}
                                                                disabled={isApprovalsLoading}
                                                                useIcon={true}
                                                            >
                                                                Hold
                                                            </ProposalButton>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
        );
    };

    return (
        <>
            {/* Steps Container */}
            <div className="space-y-0">
                {groupedSteps.map((item, groupIndex) => {
                    // Handle grouped item (parent with children)
                    if ('parent' in item) {
                        const { parent, children } = item;
                        const parentStatus = getParentStatus(children);
                        const parentStatusText = getParentStatusText(parent, children);
                        
                        return (
                            <div key={`group-${parent.step_id || parent.id || groupIndex}`} className="relative">
                                {/* Render parent approval_chain with aggregated status */}
                                {renderStepItem(
                                    { ...parent, status: parentStatus as any, status_display: parentStatusText },
                                    groupIndex,
                                    false,
                                    groupedSteps.length,
                                    true
                                )}
                                
                                {/* Render children indented */}
                                <div className="ml-4 border-l-2 border-muted pl-2 space-y-0">
                                    {children.map((child, childIndex) => {
                                        return (
                                            <div key={`child-${child.step_id || child.id || childIndex}`}>
                                                {renderStepItem(
                                                    child,
                                                    childIndex,
                                                    true,
                                                    children.length,
                                                    childIndex < children.length - 1
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    } else {
                        // Render regular step
                        return renderStepItem(
                            item,
                            groupIndex,
                            false,
                            groupedSteps.length,
                            groupIndex < groupedSteps.length - 1
                        );
                    }
                })}
            </div>

            {/* Cross-Util Approval Dialog with Project Selection */}
            {showProjectsDialog && projectsDialogData && (
                <ApprovalWithProjectsDialog
                    isOpen={showProjectsDialog}
                    onClose={() => {
                        setShowProjectsDialog(false);
                        setProjectsDialogData(null);
                    }}
                    stepId={String(projectsDialogData.step.id ?? '')}
                    proposalName={workflowResponse?.entity_name || 'Proposal'}
                    departmentId={projectsDialogData.step.context?.metadata?.department_id || ''}
                    fiscalYear={projectsDialogData.step.context?.metadata?.fiscal_year || (() => { const now = new Date(); return now.getMonth() >= 3 ? now.getFullYear() + 1 : now.getFullYear(); })()}
                    shortfallAmount={projectsDialogShortfall}
                    initiatorSelections={projectsDialogInitiatorSelections}
                    availableProjects={availableProjects || []}
                    isLoadingProjects={isLoadingProjects}
                    currencyUnitOverride={projectsDialogCurrencyUnit}
                    isSubmitting={isApprovalsLoading}
                    onSubmit={(values) => {
                        // Call the parent's approval action with project selections
                        onApprovalAction?.(
                            {
                                ...projectsDialogData.approval,
                                project_selections: values.project_selections,
                                comment: values.comment
                            },
                            ApprovalActions.APPROVE
                        );
                        setShowProjectsDialog(false);
                        setProjectsDialogData(null);
                    }}
                />
            )}

            {/* Approval Note Dialog */}
            {showApprovalNoteDialog && approvalNoteDialogData && (
                <ApprovalNoteDialog
                    isOpen={showApprovalNoteDialog}
                    onClose={() => {
                        setShowApprovalNoteDialog(false);
                        setApprovalNoteDialogData(null);
                    }}
                    stepId={String(approvalNoteDialogData.step.id ?? '')}
                    proposalName={workflowResponse?.entity_name || 'Proposal'}
                    isSubmitting={isApprovalsLoading}
                    onSubmit={(values) => {
                        // Call the parent's approval action with optional comment
                        onApprovalAction?.(
                            {
                                ...approvalNoteDialogData.approval,
                                comment: values.comment
                            },
                            ApprovalActions.APPROVE
                        );
                        setShowApprovalNoteDialog(false);
                        setApprovalNoteDialogData(null);
                    }}
                />
            )}
        </>
    );
}
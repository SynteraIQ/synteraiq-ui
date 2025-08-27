import { Loading, cn } from "@synteraiq/design-system";
import { Check, Clock, X, Minus, CircleDot } from "lucide-react";
import { useFetchWorkflowSteps } from "../api/useFetchWorkflowStatus";
import { WorkflowStepFormatted } from "../model/types";
import { buildFormattedWorkflowSteps } from "../utils/step-utils";

interface StepIconProps {
    status: string;
}

function StepIcon({ status }: StepIconProps) {
    if (status === 'completed') {
        return (
            <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
            </div>
        );
    }

    if (status === 'failed') {
        return (
            <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
                <X className="w-3.5 h-3.5 text-white" strokeWidth={3} />
            </div>
        );
    }

    if (status === 'in_progress') {
        return (
            <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center animate-pulse">
                <CircleDot className="w-3.5 h-3.5 text-white" strokeWidth={2} />
            </div>
        );
    }

    if (status === 'skipped') {
        return (
            <div className="w-6 h-6 rounded-full border-2 border-gray-300 bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
                <Minus className="w-3 h-3 text-gray-400" strokeWidth={2} />
            </div>
        );
    }

    // Default for any other status
    return (
        <div className="w-6 h-6 rounded-full border-2 border-gray-300 bg-white dark:bg-gray-800 flex items-center justify-center">
            <Clock className="w-3 h-3 text-gray-400" strokeWidth={2} />
        </div>
    );
}

export const WorkflowVerticalStepsPanel = ({ workflowInstanceId }: { workflowInstanceId?: string | null }) => {

    const { data: workflowResponse, isLoading, error } = useFetchWorkflowSteps(workflowInstanceId);
    const steps: WorkflowStepFormatted[] = buildFormattedWorkflowSteps(workflowResponse?.steps);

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

    if (!steps.length) {
        return (
            <div className="text-muted-foreground text-xs space-y-1">
                <p>Workflow steps loading...</p>
                <p className="text-xs opacity-60">Please wait while we fetch the workflow details</p>
            </div>
        );
    }

    const ListItem = ({ label, children }: { label: string, children: React.ReactNode }) => {
        return (
            <div className="flex flex-col">

                <p className="text-xs font-medium text-muted-foreground">
                    {label}
                </p>
                <div className="text-xs">
                    {children}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-0">
            {steps.map((step, index) => (
                <div key={index} className="relative">
                    {/* Connector Line */}
                    {index < steps.length - 1 && (
                        <div
                            className={cn(
                                "absolute left-3 top-8 w-0.5 h-[calc(100%-0.5rem)]",
                                step.status === 'completed'
                                    ? 'bg-emerald-500'
                                    : 'bg-gray-200 dark:bg-gray-700'
                            )}
                        />
                    )}

                    {/* Step Item */}
                    <div className="flex gap-3 pb-6">
                        {/* Icon */}
                        <div className="flex-shrink-0 mt-0.5">
                            <StepIcon status={step.status} />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            {/* User and Role */}
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="text-sm font-medium text-foreground">
                                        {step.approver || step.step}
                                    </p>
                                    {step.step && step.approver && step.step !== step.approver && (
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            {step.step}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Status and Timestamp */}
                            <div className="flex items-center gap-3 mt-1.5">
                                <span className={cn(
                                    "text-xs",
                                    step.status === 'completed'
                                        ? "text-emerald-600 dark:text-emerald-400"
                                        : step.status === 'failed'
                                            ? "text-red-600 dark:text-red-400"
                                            : step.status === 'in_progress'
                                                ? "text-amber-600 dark:text-amber-400"
                                                : "text-muted-foreground"
                                )}>
                                    {step.status === 'completed' ? 'Approved' :
                                        step.status === 'failed' ? 'Rejected' :
                                            step.status === 'in_progress' ? 'In Progress' :
                                                step.status === 'skipped' ? 'Skipped' :
                                                    step.status}
                                </span>
                            </div>
                            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                <ListItem label="Assigned On">{step.assignedOn}</ListItem>
                                <ListItem label="Completed On">{step.completedOn}</ListItem>
                            </div>

                            {/* Decision and Timestamp from original data */}
                            {step.decision && (
                                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                    <span>
                                        Decision: <span className="text-foreground">{step.decision}</span>
                                    </span>
                                </div>
                            )}

                            {/* Comments */}
                            {step.comments && (
                                <div className="mt-2.5 p-2.5 bg-muted/40 rounded-md border border-border/50">
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        {step.comments}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
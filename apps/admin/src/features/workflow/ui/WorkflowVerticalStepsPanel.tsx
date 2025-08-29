import { Loading, beautifyText, cn, formatDateCompact } from "@synteraiq/design-system";
import { Check, Clock, X, Minus, CircleDot } from "lucide-react";
import { useFetchWorkflowSteps } from "../api/useFetchWorkflowStatus";
import { buildFormattedWorkflowSteps } from "../utils/step-utils";
import { useMemo } from "react";
import { WorkflowStep } from "../model/types";
import { getWorkflowStyle } from "../utils/style";
import { WorkflowStatus } from "../model/types";
import React from "react";
import { WorkflowBadge } from "./WorkflowBadge";

function StepIcon({ status }: { status: WorkflowStatus }) {
    const style = getWorkflowStyle(status);

    return (
        <div className={cn("w-6 h-6 rounded-full flex items-center justify-center", style.textColor, style.bg)}>
            {React.cloneElement(style.icon, { className: "w-3.5 h-3.5" })}
        </div>
    );


}

export const WorkflowVerticalStepsPanel = ({ workflowInstanceId }: { workflowInstanceId?: string | null }) => {

    const { data: workflowResponse, isLoading, error } = useFetchWorkflowSteps(workflowInstanceId);

    const steps: WorkflowStep[] = useMemo(() => {
        return buildFormattedWorkflowSteps(workflowResponse?.steps);
    }, [workflowResponse?.steps]);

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
                    {children || '-'}
                </div>
            </div>
        );
    }

    const buildStepName = (step: WorkflowStep) => {
        if (step.assigned_to) {
            return `${step.assigned_to} - (${step.step_name})`;
        }

        return step.step_name;
    }

    return (
        <div className="space-y-0">
            {steps.map((step, index) => {
                const style = getWorkflowStyle(step.status);

                return (
                    <div key={index} className="relative">
                        {/* Connector Line */}
                        {index < steps.length - 1 && (
                            <div
                                className={cn(
                                    "absolute left-[10.5px] top-6 w-0.5 h-[calc(100%-0.5rem)]",
                                    style.bg,
                                    style.color,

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
                            <div className="flex-1 min-w-0 space-y-2">
                                {/* User and Role */}
                                <div className="flex gap-2">
                                    <div>
                                        <p className="text-md font-medium text-foreground">
                                            {buildStepName(step)}
                                        </p>

                                    </div>
                                </div>



                                <div className="flex grid grid-cols-1 xl:grid-cols-2 gap-2">
                                    <ListItem label="Assigned On">{formatDateCompact(step.started_at)}</ListItem>
                                    <ListItem label="Completed On">{formatDateCompact(step.completed_at)}</ListItem>

                                    {Object.entries(step.metadata || {}).map(([key, value]) => (
                                        <ListItem key={key} label={beautifyText(key)}>{value}</ListItem>
                                    ))}
                                </div>

                                {/* Status and Timestamp */}
                                <WorkflowBadge status={step.status} />
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
    );
}
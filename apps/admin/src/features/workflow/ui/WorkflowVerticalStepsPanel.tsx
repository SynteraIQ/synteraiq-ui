import { Card, Loading } from "@synteraiq/design-system";
import { Calendar } from "lucide-react";
import { useFetchWorkflowSteps } from "../api/useFetchWorkflowStatus";
import { WorkflowStepFormatted } from "../model/types";
import { buildFormattedWorkflowSteps } from "../utils/step-utils";
import { WorkflowIcon } from "./WorkflowIcon";

export const WorkflowVerticalStepsPanel = ({ workflowInstanceId }: { workflowInstanceId?: string | null }) => {

    if (!workflowInstanceId) {
        return null;
    }

    const { data: workflowResponse, isLoading } = useFetchWorkflowSteps(workflowInstanceId);
    const steps: WorkflowStepFormatted[] = buildFormattedWorkflowSteps(workflowResponse?.steps);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loading />
            </div>
        );
    }

    return steps.map((step, index) => (
        <div key={index} className="relative">
            {/* Connector Line */}
            {index < steps.length - 1 && (
                <div className={`absolute left-6 top-12 w-0.5 h-12 ${step.status === 'completed' ? 'bg-green-300' : 'bg-gray-200'
                    }`} />
            )}

            {/* Step Card */}
            <Card className={`p-4 ${step.status === 'in_progress' ? 'border-orange-300 bg-orange-50/50 dark:bg-orange-900/10' : ''
                }`}>
                <div className="flex items-start gap-3">
                    <div className="mt-1">
                        <WorkflowIcon status={step.status} />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-foreground">{step.step}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    {step.approver}
                                </p>
                            </div>
                            {step.timestamp && (
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {step.timestamp}
                                </span>
                            )}
                        </div>
                        {step.comments && (
                            <div className="mt-2 p-2 bg-muted/50 rounded">
                                <p className="text-xs italic">"{step.comments}"</p>
                            </div>
                        )}
                    </div>
                </div>
            </Card>
        </div>

    ))
}
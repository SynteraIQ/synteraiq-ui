import React from "react";
import { cn } from "../../../utils";
import { StatusBadge } from "../../StatusBadge/StatusBadge";
import { formatDateCompact } from "../../../utils";
import { CheckCircle, Clock, XCircle, Loader2, ChevronRight } from "lucide-react";

export interface ApprovalStep {
  id: string;
  name: string;
  status: "pending" | "completed" | "failed" | "in_progress" | "expired" | "rejected";
  approver: string;
  completed_at?: string | null;
  notes?: string;
}

export interface HorizontalApprovalWorkflowProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Array of approval steps
   */
  steps: ApprovalStep[];
  /**
   * Currently selected step index
   */
  selectedStepIndex?: number;
  /**
   * Callback when a step is clicked
   */
  onStepClick?: (step: ApprovalStep, index: number) => void;
  /**
   * Show connecting lines between steps
   */
  showConnectors?: boolean;
  /**
   * Compact mode with smaller spacing
   */
  compact?: boolean;
  /**
   * Custom step renderer
   */
  renderStep?: (step: ApprovalStep, index: number, isSelected: boolean) => React.ReactNode;
}

const statusConfig = {
  completed: {
    color: "bg-green-500 border-green-500",
    lineColor: "bg-green-500",
    badgeColor: "bg-green-100 text-green-800 hover:bg-green-100",
    icon: CheckCircle,
    label: "Completed",
    iconColor: "text-white",
  },
  in_progress: {
    color: "bg-blue-500 border-blue-500",
    lineColor: "bg-blue-500",
    badgeColor: "bg-blue-100 text-blue-800 hover:bg-blue-100",
    icon: Loader2,
    label: "In Progress",
    iconColor: "text-white",
  },
  failed: {
    color: "bg-red-500 border-red-500",
    lineColor: "bg-red-500",
    badgeColor: "bg-red-100 text-red-800 hover:bg-red-100",
    icon: XCircle,
    label: "Failed",
    iconColor: "text-white",
  },
  expired: {
    color: "bg-orange-500 border-orange-500",
    lineColor: "bg-orange-500",
    badgeColor: "bg-orange-100 text-orange-800 hover:bg-orange-100",
    icon: XCircle,
    label: "Expired",
    iconColor: "text-white",
  },
  pending: {
    color: "bg-white border-gray-300",
    lineColor: "bg-gray-300",
    badgeColor: "bg-gray-100 text-gray-800 hover:bg-gray-100",
    icon: Clock,
    label: "Pending",
    iconColor: "text-gray-400",
  },
  rejected: {
    color: "bg-red-500 border-red-500",
    lineColor: "bg-red-500",
    badgeColor: "bg-red-100 text-red-800 hover:bg-red-100",
    icon: XCircle,
    label: "Rejected",
    iconColor: "text-white",
  },
};

function DefaultStepRenderer({
  step,
  index,
  isSelected,
  isLast,
  compact,
  onClick,
}: {
  step: ApprovalStep;
  index: number;
  isSelected: boolean;
  isLast?: boolean;
  compact?: boolean;
  onClick?: () => void;
}) {
  const config = statusConfig[step.status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <div 
      className={cn(
        "relative flex flex-col items-center cursor-pointer group",
        compact ? "min-w-[120px]" : "min-w-[160px]"
      )}
      onClick={onClick}
    >
      {/* Step indicator */}
      <div className="relative z-10">
        <div
          className={cn(
            "rounded-full border-2 flex items-center justify-center transition-all duration-300",
            "group-hover:scale-110 group-hover:shadow-xl",
            compact ? "h-10 w-10" : "h-12 w-12",
            config.color,
            isSelected && "ring-4 ring-offset-2 ring-blue-400",
            step.status === 'pending' && "shadow-md"
          )}
        >
          <Icon
            className={cn(
              "drop-shadow-sm",
              compact ? "h-5 w-5" : "h-6 w-6",
              config.iconColor,
              step.status === "in_progress" && "animate-spin",
            )}
          />
        </div>
      </div>

      {/* Step content */}
      <div className={cn("text-center mt-3", compact ? "px-2" : "px-4")}>
        <h3 className={cn(
          "font-semibold text-gray-900 transition-colors duration-200",
          compact ? "text-xs" : "text-sm",
          isSelected && "text-blue-600"
        )}>
          {step.name}
        </h3>
        
        <p className={cn(
          "text-gray-600 mt-1",
          compact ? "text-[10px]" : "text-xs"
        )}>
          {step.approver}
        </p>

        {step.completed_at && (
          <p className={cn(
            "text-gray-400 mt-1",
            compact ? "text-[10px]" : "text-xs"
          )}>
            {formatDateCompact(step.completed_at)}
          </p>
        )}

        <div className="mt-2">
          <StatusBadge 
            status={step.status} 
            className={cn(
              compact && "text-[10px] px-2 py-0.5"
            )}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * HorizontalApprovalWorkflow component for displaying approval process steps horizontally
 * 
 * @example
 * ```tsx
 * const steps = [
 *   { id: '1', name: 'Manager', status: 'completed', approver: 'John Doe' },
 *   { id: '2', name: 'Director', status: 'in_progress', approver: 'Jane Smith' },
 *   { id: '3', name: 'Executive', status: 'pending', approver: 'Bob Wilson' }
 * ];
 * 
 * <HorizontalApprovalWorkflow 
 *   steps={steps} 
 *   selectedStepIndex={1}
 *   onStepClick={(step, index) => console.log(step, index)}
 * />
 * ```
 */
const HorizontalApprovalWorkflow = React.forwardRef<HTMLDivElement, HorizontalApprovalWorkflowProps>(
  ({ 
    className, 
    steps, 
    selectedStepIndex = 0,
    onStepClick,
    showConnectors = true,
    compact = false,
    renderStep,
    ...props 
  }, ref) => {
    if (!steps || steps.length === 0) {
      return (
        <div ref={ref} className={cn("p-6 bg-gray-50 rounded-lg border border-gray-200", className)} {...props}>
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <Clock className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No approval steps defined</p>
            </div>
          </div>
        </div>
      );
    }

    const completedSteps = steps.filter(step => step.status === 'completed').length;
    const totalSteps = steps.length;
    const progressPercentage = (completedSteps / totalSteps) * 100;

    return (
      <div ref={ref} className={cn("w-full", className)} {...props}>
        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Progress: {completedSteps} of {totalSteps} completed
            </span>
            <span className="text-sm font-medium text-gray-700">
              {Math.round(progressPercentage)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-500 ease-out rounded-full"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Horizontal steps */}
        <div className="relative">
          <div className="flex items-center justify-between overflow-x-auto py-4">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className="flex-shrink-0">
                  {renderStep ? (
                    renderStep(step, index, index === selectedStepIndex)
                  ) : (
                    <DefaultStepRenderer
                      step={step}
                      index={index}
                      isSelected={index === selectedStepIndex}
                      isLast={index === steps.length - 1}
                      compact={compact}
                      onClick={() => onStepClick?.(step, index)}
                    />
                  )}
                </div>
                
                {/* Connector line */}
                {showConnectors && index < steps.length - 1 && (
                  <div className="flex-1 flex items-center mx-2 relative">
                    <div 
                      className={cn(
                        "flex-1 h-0.5 transition-all duration-300",
                        step.status === 'completed' ? 'bg-green-500' : 'bg-gray-300'
                      )}
                    />
                    <ChevronRight 
                      className={cn(
                        "absolute -right-3 top-1/2 transform -translate-y-1/2",
                        "h-4 w-4",
                        step.status === 'completed' ? 'text-green-500' : 'text-gray-400'
                      )}
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    );
  }
);

HorizontalApprovalWorkflow.displayName = "HorizontalApprovalWorkflow";

export { HorizontalApprovalWorkflow };
import React from "react";
import { cn } from "../../../utils";
import { StatusBadge } from "../../StatusBadge/StatusBadge";
import { formatDateCompact } from "../../../utils";
import { CheckCircle, Clock, XCircle, Loader2 } from "lucide-react";

export interface ApprovalStep {
  id: string;
  name: string;
  status: "pending" | "completed" | "failed" | "in_progress" | "expired";
  approver: string;
  completed_at?: string | null;
  notes?: string;
}

export interface ApprovalWorkflowProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Array of approval steps
   */
  steps: ApprovalStep[];
  /**
   * Title for the workflow section
   */
  title?: string;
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
  renderStep?: (step: ApprovalStep, index: number) => React.ReactNode;
  /**
   * Callback when a step is clicked
   */
  onStepClick?: (step: ApprovalStep, index: number) => void;
  /**
   * Index of the currently selected step
   */
  selectedStepIndex?: number;
}

const statusConfig = {
  completed: {
    color: "bg-green-500 border-green-500",
    lineColor: "bg-green-500",
    badgeColor: "bg-green-100 text-green-800 hover:bg-green-100",
    icon: CheckCircle,
    label: "Completed",
  },
  in_progress: {
    color: "bg-blue-500 border-blue-500",
    lineColor: "bg-blue-500",
    badgeColor: "bg-blue-100 text-blue-800 hover:bg-blue-100",
    icon: Loader2,
    label: "In Progress",
  },
  failed: {
    color: "bg-red-500 border-red-500",
    lineColor: "bg-red-500",
    badgeColor: "bg-red-100 text-red-800 hover:bg-red-100",
    icon: XCircle,
    label: "Failed",
  },
  expired: {
    color: "bg-orange-500 border-orange-500",
    lineColor: "bg-orange-500",
    badgeColor: "bg-orange-100 text-orange-800 hover:bg-orange-100",
    icon: XCircle,
    label: "Expired",
  },
  pending: {
    color: "bg-gray-200 border-gray-300",
    lineColor: "bg-gray-200",
    badgeColor: "bg-gray-100 text-gray-800 hover:bg-gray-100",
    icon: Clock,
    label: "Pending",
  },
};

function DefaultStepRenderer({
  step,
  index,
  showConnectors,
  compact,
  isLast,
  onStepClick,
  isSelected,
}: {
  step: ApprovalStep;
  index: number;
  showConnectors?: boolean;
  compact?: boolean;
  isLast?: boolean;
  onStepClick?: (step: ApprovalStep, index: number) => void;
  isSelected?: boolean;
}) {
  const config = statusConfig[step.status];
  const Icon = config.icon;

  const isClickable = !!onStepClick;

  return (
    <div 
      className={cn(
        "relative flex items-start group pb-8 last:pb-0",
        isClickable && "cursor-pointer transition-all duration-200 p-3 rounded-lg -m-3",
        isClickable && isSelected && "bg-blue-50 border border-blue-300 shadow-sm",
        isClickable && !isSelected && "hover:bg-gray-50 border border-transparent"
      )}
      onClick={() => onStepClick && onStepClick(step, index)}
    >
      {/* Vertical line that extends full height */}
      {showConnectors && !isLast && (
        <div 
          className="absolute rounded-full transition-all duration-300"
          style={{
            left: compact ? '10px' : '12px',
            top: compact ? '20px' : '28px',
            bottom: 0,
            width: '3px',
            backgroundColor: step.status === 'completed' ? '#34d399' : 
                           step.status === 'failed' ? '#f87171' : 
                           step.status === 'expired' ? '#fb923c' :
                           step.status === 'in_progress' ? '#60a5fa' : '#cbd5e1'
          }}
        />
      )}

      {/* Step indicator with enhanced styling */}
      <div className="relative z-10 flex-shrink-0">
        <div
          className={cn(
            "rounded-full border-2 flex items-center justify-center transition-all duration-300",
            isClickable ? "shadow-md" : "shadow-lg group-hover:scale-110 group-hover:shadow-xl",
            compact ? "h-5 w-5" : isClickable ? "h-6 w-6" : "h-7 w-7",
            config.color,
            isSelected && "ring-2 ring-blue-400 ring-offset-2"
          )}
        >
          <Icon
            className={cn(
              "text-white drop-shadow-sm",
              compact ? "h-2.5 w-2.5" : "h-3.5 w-3.5",
              step.status === "in_progress" && "animate-spin",
            )}
          />
        </div>
      </div>

      {/* Step content with improved spacing */}
      <div className={cn("ml-4 flex-1 transition-all duration-200 min-h-0 min-w-0")}>
        <div className="flex flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className={cn(
              "font-semibold transition-colors duration-200 break-words",
              compact ? "text-sm" : isClickable ? "text-sm" : "text-base",
              isSelected ? "text-blue-900" : "text-gray-900"
            )}>
              {step.name}
            </h3>
            <div className="flex-shrink-0">
              <StatusBadge status={step.status} compact />
            </div>
          </div>
          
          <p className={cn(
            "text-gray-600 font-medium transition-colors duration-200 break-words",
            compact ? "text-xs" : "text-sm"
          )}>
            {step.approver}
          </p>

          {step.completed_at && (
              <p className={cn(
                "text-gray-400 font-medium flex items-center gap-1",
                compact ? "text-xs" : "text-xs"
              )}>
                <Clock className="h-3 w-3" />
                {formatDateCompact(step.completed_at)}
              </p>
            )}

            {/* Action indicator for in_progress steps when clickable */}
            {isClickable && step.status === 'in_progress' && (
              <div className="mt-2 flex items-center text-xs text-orange-600">
                <div className="w-2 h-2 bg-orange-500 rounded-full mr-2 animate-pulse"></div>
                Action Required
              </div>
            )}
        </div>
      </div>
    </div>
  );
}

/**
 * ApprovalWorkflow component for displaying approval process steps
 * 
 * @example
 * ```tsx
 * const steps = [
 *   { id: '1', name: 'Manager', status: 'completed', approver: 'John Doe' },
 *   { id: '2', name: 'Director', status: 'pending', approver: 'Jane Smith' }
 * ];
 * 
 * <ApprovalWorkflow steps={steps} title="Approval Process" />
 * ```
 */
const ApprovalWorkflow = React.forwardRef<HTMLDivElement, ApprovalWorkflowProps>(
  ({ 
    className, 
    steps, 
    title = "Approval Workflow",
    showConnectors = true,
    compact = false,
    renderStep,
    onStepClick,
    selectedStepIndex,
    ...props 
  }, ref) => {
    if (!steps || steps.length === 0) {
      return (
        <div ref={ref} className={cn("p-6 bg-gray-50 rounded-lg border border-gray-200", className)} {...props}>
          <h4 className="font-semibold text-gray-900 mb-2">{title}</h4>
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
        {title && (
          <div className="mb-6">
            <h2 className={cn(
              "font-bold text-gray-900 mb-2",
              compact ? "text-lg" : "text-xl"
            )}>
              {title}
            </h2>
            
            {/* Progress indicator */}
            <div className="flex items-center gap-3 mb-1">
              <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-500 ease-out rounded-full"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <span className="text-xs font-medium text-gray-600 min-w-fit">
                {completedSteps}/{totalSteps} completed
              </span>
            </div>
          </div>
        )}

        <div className={cn(
          "relative",
          onStepClick && "space-y-3"
        )}>
          {steps.map((step, index) => (
            <div key={step.id}>
              {renderStep ? (
                renderStep(step, index)
              ) : (
                <DefaultStepRenderer
                  step={step}
                  index={index}
                  showConnectors={showConnectors && !onStepClick}
                  compact={compact}
                  isLast={index === steps.length - 1}
                  onStepClick={onStepClick}
                  isSelected={selectedStepIndex === index}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }
);

ApprovalWorkflow.displayName = "ApprovalWorkflow";

export { ApprovalWorkflow };
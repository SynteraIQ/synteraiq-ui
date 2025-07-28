import * as React from "react";
import { cn } from "../../utils/cn";
import { StepCard } from "../StepCard/StepCard";

export interface Step {
  /**
   * Unique identifier for the step
   */
  id: string;
  /**
   * Step number (1, 2, 3, etc.)
   */
  number: number;
  /**
   * Display title
   */
  title: string;
  /**
   * Description of the step
   */
  description: string;
  /**
   * Icon for the step
   */
  icon: React.ReactNode;
  /**
   * Button text
   */
  buttonText: string;
  /**
   * Current status of the step
   */
  status: "pending" | "active" | "completed" | "error";
  /**
   * Click handler
   */
  onClick?: () => void;
  /**
   * Loading state
   */
  loading?: boolean;
}

export interface StepSequenceProps {
  /**
   * Array of steps to display
   */
  steps: Step[];
  /**
   * Optional title for the sequence
   */
  title?: string;
  /**
   * Optional description
   */
  description?: string;
  /**
   * Layout orientation
   */
  orientation?: "horizontal" | "vertical";
  /**
   * Show connecting lines between steps
   */
  showConnectors?: boolean;
  /**
   * Additional className
   */
  className?: string;
}

/**
 * StepSequence component for displaying a series of workflow steps.
 * Provides clear visual hierarchy and sequence indication.
 * 
 * @example
 * ```tsx
 * <StepSequence
 *   title="Getting Started"
 *   steps={[
 *     {
 *       id: "upload",
 *       number: 1,
 *       title: "Upload AOP",
 *       description: "Upload your project list",
 *       icon: <UploadIcon />,
 *       buttonText: "Upload AOP",
 *       status: "completed",
 *       onClick: handleUpload
 *     },
 *     // ... more steps
 *   ]}
 *   showConnectors
 * />
 * ```
 */
const StepSequence = React.forwardRef<HTMLDivElement, StepSequenceProps>(
  ({ 
    steps,
    title,
    description,
    orientation = "horizontal",
    showConnectors = true,
    className,
    ...props 
  }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("space-y-4", className)}
        {...props}
      >
        {/* Header */}
        {(title || description) && (
          <div>
            {title && (
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-sm text-gray-600">
                {description}
              </p>
            )}
          </div>
        )}

        {/* Steps Container */}
        <div className={cn(
          "relative",
          {
            "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4": orientation === "horizontal",
            "space-y-4": orientation === "vertical"
          }
        )}>
          {/* Connecting Lines */}
          {showConnectors && orientation === "horizontal" && steps.length > 1 && (
            <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 transform -translate-y-1/2 -z-10">
              <div 
                className="h-full bg-primary transition-all duration-500"
                style={{ 
                  width: `${(steps.filter(s => s.status === 'completed').length / (steps.length - 1)) * 100}%` 
                }}
              />
            </div>
          )}

          {/* Steps */}
          {steps.map((step, index) => (
            <div key={step.id} className="relative">
              <StepCard
                step={step.number}
                status={step.status}
                title={step.title}
                description={step.description}
                icon={step.icon}
                buttonText={step.buttonText}
                loading={step.loading}
                onClick={step.onClick}
                clickableCard
              />

              {/* Step Sequence Indicator */}
              <div className="absolute -top-2 -left-2 z-20">
                <div className={cn(
                  "w-6 h-6 rounded-full border-2 border-white text-xs font-bold flex items-center justify-center",
                  {
                    "bg-primary text-white": step.status === "active",
                    "bg-green-500 text-white": step.status === "completed", 
                    "bg-gray-300 text-gray-600": step.status === "pending",
                    "bg-red-500 text-white": step.status === "error"
                  }
                )}>
                  {step.status === "completed" ? (
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    step.number
                  )}
                </div>
              </div>

              {/* Vertical Connector */}
              {showConnectors && orientation === "vertical" && index < steps.length - 1 && (
                <div className="absolute left-1/2 -bottom-2 w-0.5 h-4 bg-gray-200 transform -translate-x-1/2">
                  {step.status === "completed" && (
                    <div className="w-full h-full bg-primary" />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Progress Summary */}
        <div className="flex items-center justify-between text-sm text-gray-600 pt-2 border-t">
          <div>
            Steps completed: {steps.filter(s => s.status === 'completed').length} of {steps.length}
          </div>
          <div className="flex space-x-2">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-gray-300 rounded-full" />
              <span className="text-xs">Pending</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-primary rounded-full" />
              <span className="text-xs">Active</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span className="text-xs">Completed</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

StepSequence.displayName = "StepSequence";

export { StepSequence };
export type { Step };
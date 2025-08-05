import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils";
import { Card, CardContent } from "../ui/Card/Card";
import { Button } from "../ui/Button/Button";

const stepCardVariants = cva(
  [
    "h-full border-2 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer",
    "group relative overflow-hidden"
  ],
  {
    variants: {
      status: {
        active: [
          "border-primary bg-gradient-to-br from-blue-50 to-blue-100/50",
          "hover:from-blue-100 hover:to-blue-200/50"
        ],
        completed: [
          "border-green-500 bg-gradient-to-br from-green-50 to-green-100/50",
          "hover:from-green-100 hover:to-green-200/50"
        ],
        pending: [
          "border-gray-300 bg-gradient-to-br from-gray-50 to-gray-100/50",
          "hover:from-gray-100 hover:to-gray-200/50"
        ],
        error: [
          "border-red-500 bg-gradient-to-br from-red-50 to-red-100/50",
          "hover:from-red-100 hover:to-red-200/50"
        ]
      }
    },
    defaultVariants: {
      status: "pending"
    }
  }
);

const stepIndicatorVariants = cva(
  [
    "w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-bold",
    "relative z-10"
  ],
  {
    variants: {
      status: {
        active: "bg-primary",
        completed: "bg-green-500",
        pending: "bg-gray-400",
        error: "bg-red-500"
      }
    },
    defaultVariants: {
      status: "pending"
    }
  }
);

export interface StepCardProps extends VariantProps<typeof stepCardVariants> {
  /**
   * Step number to display
   */
  step: number;
  /**
   * Title of the step
   */
  title: string;
  /**
   * Description of what this step does
   */
  description: string;
  /**
   * Icon to display for this step
   */
  icon: React.ReactNode;
  /**
   * Button text
   */
  buttonText: string;
  /**
   * Button loading state
   */
  loading?: boolean;
  /**
   * Click handler for the card or button
   */
  onClick?: () => void;
  /**
   * Whether the entire card should be clickable
   */
  clickableCard?: boolean;
  /**
   * Additional className
   */
  className?: string;
}

/**
 * StepCard component for workflow steps with clear visual hierarchy.
 * 
 * @example
 * ```tsx
 * <StepCard
 *   step={1}
 *   status="active"
 *   title="Upload AOP"
 *   description="Upload your project list to initialize budget lines"
 *   icon={<UploadIcon />}
 *   buttonText="Upload AOP"
 *   onClick={handleUpload}
 *   clickableCard
 * />
 * ```
 */
const StepCard = React.forwardRef<HTMLDivElement, StepCardProps>(
  ({ 
    step,
    status = "pending",
    title,
    description,
    icon,
    buttonText,
    loading = false,
    onClick,
    clickableCard = true,
    className,
    ...props 
  }, ref) => {
    const handleClick = (e: React.MouseEvent) => {
      if (clickableCard && onClick && !loading) {
        onClick();
      }
    };

    const handleButtonClick = (e: React.MouseEvent) => {
      e.stopPropagation(); // Prevent card click when button is clicked
      if (onClick && !loading) {
        onClick();
      }
    };

    return (
      <div
        ref={ref}
        className={cn(stepCardVariants({ status }), className)}
        onClick={clickableCard ? handleClick : undefined}
        role={clickableCard ? "button" : undefined}
        tabIndex={clickableCard ? 0 : undefined}
        onKeyDown={clickableCard ? (e) => {
          if ((e.key === 'Enter' || e.key === ' ') && onClick && !loading) {
            e.preventDefault();
            onClick();
          }
        } : undefined}
        {...props}
      >
        <Card className="h-full border-0 bg-transparent shadow-none">
          <CardContent className="p-4 space-y-3">
            {/* Header with icon and step indicator */}
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-md bg-white/50 backdrop-blur-sm">
                <div className="w-4 h-4 text-current">
                  {icon}
                </div>
              </div>
              <div className={cn(stepIndicatorVariants({ status }))}>
                {status === 'completed' ? (
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  step
                )}
              </div>
            </div>

            {/* Content */}
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-900 text-sm leading-tight">
                {title}
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                {description}
              </p>
            </div>

            {/* Action Button */}
            <Button
              onClick={handleButtonClick}
              disabled={loading || status === 'completed'}
              loading={loading}
              size="sm"
              variant={status === 'completed' ? 'secondary' : 'default'}
              className={cn(
                "w-full text-xs h-8",
                {
                  "bg-green-600 hover:bg-green-700": status === 'active',
                  "bg-gray-500": status === 'completed'
                }
              )}
            >
              {status === 'completed' ? 'Completed' : buttonText}
            </Button>

            {/* Progress indicator line for connecting steps */}
            {status === 'active' && (
              <div className="absolute top-1/2 -right-px w-4 h-0.5 bg-primary/30 transform -translate-y-1/2 z-0" />
            )}
          </CardContent>
        </Card>
      </div>
    );
  }
);

StepCard.displayName = "StepCard";

export { StepCard, stepCardVariants };
export type { VariantProps };
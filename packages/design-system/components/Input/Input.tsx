import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@synteraiq/utils";

const inputVariants = cva(
  [
    // Base styles
    "flex w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs",
    "transition-[color,box-shadow] outline-none",
    // Text and placeholder styles
    "file:text-foreground placeholder:text-muted-foreground",
    "selection:bg-primary selection:text-primary-foreground",
    // Focus styles
    "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
    // Validation styles
    "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
    // File input styles
    "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium",
    // Disabled styles
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
    // Dark mode styles
    "dark:bg-input/30 border-input",
    // Responsive text size
    "md:text-sm"
  ],
  {
    variants: {
      size: {
        sm: "h-8 px-2 py-1 text-sm",
        default: "h-9 px-3 py-1",
        lg: "h-11 px-4 py-2",
      },
      variant: {
        default: "",
        filled: "bg-muted border-transparent focus-visible:bg-background",
        ghost: "border-transparent shadow-none hover:bg-muted focus-visible:bg-background focus-visible:border-input",
      }
    },
    defaultVariants: {
      size: "default",
      variant: "default",
    },
  }
);

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {
  /**
   * Icon to display at the start of the input
   */
  startIcon?: React.ReactNode;
  /**
   * Icon to display at the end of the input
   */
  endIcon?: React.ReactNode;
  /**
   * Whether the input has an error state
   */
  error?: boolean;
  /**
   * Helper text to display below the input
   */
  helperText?: string;
  /**
   * Label for the input
   */
  label?: string;
}

/**
 * Input component that follows the SynterAIQ design system.
 * 
 * @example
 * ```tsx
 * <Input 
 *   label="Email"
 *   placeholder="Enter your email"
 *   type="email"
 * />
 * 
 * <Input 
 *   startIcon={<SearchIcon />}
 *   placeholder="Search..."
 * />
 * 
 * <Input
 *   error
 *   helperText="This field is required"
 * />
 * ```
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ 
    className, 
    type, 
    size,
    variant,
    startIcon,
    endIcon,
    error,
    helperText,
    label,
    id,
    ...props 
  }, ref) => {
    const inputId = id || React.useId();
    const hasIcons = startIcon || endIcon;

    const inputElement = (
      <div className="relative">
        {startIcon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground pointer-events-none">
            {startIcon}
          </div>
        )}
        <input
          id={inputId}
          type={type}
          ref={ref}
          data-slot="input"
          className={cn(
            inputVariants({ size, variant }),
            {
              "pl-10": startIcon,
              "pr-10": endIcon,
              "border-destructive": error,
            },
            className
          )}
          aria-invalid={error}
          aria-describedby={helperText ? `${inputId}-helper` : undefined}
          {...props}
        />
        {endIcon && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground pointer-events-none">
            {endIcon}
          </div>
        )}
      </div>
    );

    if (label || helperText) {
      return (
        <div className="space-y-2">
          {label && (
            <label 
              htmlFor={inputId}
              className="block text-sm font-medium text-foreground"
            >
              {label}
            </label>
          )}
          {inputElement}
          {helperText && (
            <p 
              id={`${inputId}-helper`}
              className={cn(
                "text-sm",
                error ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {helperText}
            </p>
          )}
        </div>
      );
    }

    return inputElement;
  }
);

Input.displayName = "Input";

export { Input, inputVariants };
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@synteraiq/utils";
import { ChevronDown } from "lucide-react";

const selectVariants = cva(
  [
    // Base styles
    "inline-flex items-center justify-between w-full rounded-md text-sm",
    "transition-all duration-200 cursor-pointer",
    "border bg-background px-3 py-2",
    // Focus styles
    "outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:border-ring",
    // Disabled styles
    "disabled:cursor-not-allowed disabled:opacity-50",
    // Hover styles
    "hover:bg-accent/50",
  ],
  {
    variants: {
      variant: {
        default: [
          "border-input",
          "focus:ring-primary/20 focus:border-primary"
        ],
        outline: [
          "border-border",
          "focus:ring-ring/20"
        ],
      },
      size: {
        sm: "h-8 px-2.5 text-xs",
        default: "h-9 px-3",
        lg: "h-10 px-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'>,
    VariantProps<typeof selectVariants> {
  /**
   * Array of options to display in the select
   */
  options: SelectOption[];
  /**
   * Placeholder text when no option is selected
   */
  placeholder?: string;
  /**
   * Whether to show the chevron icon
   */
  showChevron?: boolean;
}

/**
 * Select component that follows the SynterAIQ design system.
 * 
 * @example
 * ```tsx
 * const options = [
 *   { value: 'option1', label: 'Option 1' },
 *   { value: 'option2', label: 'Option 2' },
 *   { value: 'option3', label: 'Option 3', disabled: true }
 * ];
 * 
 * <Select 
 *   options={options}
 *   placeholder="Select an option"
 *   onChange={(e) => console.log(e.target.value)}
 * />
 * ```
 */
const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({
    className,
    variant,
    size,
    options = [],
    placeholder,
    showChevron = true,
    children,
    ...props
  }, ref) => {
    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            selectVariants({ variant, size }),
            "appearance-none pr-8",
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
          {children}
        </select>
        {showChevron && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </div>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";

export { Select, selectVariants };
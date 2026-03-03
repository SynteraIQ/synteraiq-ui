import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../../utils";
import {
  Select as ShadcnSelect,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../../../shadcn";

const selectVariants = cva(
  [
    "inline-flex items-center justify-between w-full rounded-md text-sm",
    "transition-all duration-200",
    "border bg-background",
    "outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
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
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SelectProps extends VariantProps<typeof selectVariants> {
  /**
   * Optional id for the trigger (e.g. for Label htmlFor / a11y)
   */
  id?: string;
  /**
   * Array of options to display in the select (when using simple API)
   */
  options?: readonly SelectOption[];
  /**
   * Placeholder text when no option is selected
   */
  placeholder?: string;
  /**
   * The current value of the select
   */
  value?: string;
  /**
   * Callback when the value changes (new API)
   */
  onValueChange?: (value: string) => void;
  /**
   * Legacy callback for backward compatibility
   */
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  /**
   * Whether the select is disabled
   */
  disabled?: boolean;
  /**
   * Additional class names
   */
  className?: string;
  /**
   * Default value for uncontrolled component
   */
  defaultValue?: string;
  /**
   * Children for direct shadcn API usage
   */
  children?: React.ReactNode;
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
 *   onValueChange={(value) => console.log(value)}
 * />
 * ```
 */
const Select = React.forwardRef<HTMLButtonElement, SelectProps>(
  ({
    className,
    variant,
    size,
    options,
    placeholder = "Select an option",
    value,
    onValueChange,
    onChange,
    disabled,
    defaultValue,
    children,
    ...props
  }, ref) => {
    // Handle both new and legacy callbacks
    const handleValueChange = React.useCallback((newValue: string) => {
      // Call the new API callback if provided
      if (onValueChange) {
        onValueChange(newValue);
      }
      
      // Call the legacy callback if provided for backward compatibility
      if (onChange) {
        // Create a synthetic event to maintain compatibility
        const syntheticEvent = {
          target: { value: newValue },
          currentTarget: { value: newValue },
        } as React.ChangeEvent<HTMLSelectElement>;
        onChange(syntheticEvent);
      }
    }, [onValueChange, onChange]);

    // If children are provided, use them directly (advanced API)
    if (children) {
      return (
        <ShadcnSelect
          value={value}
          onValueChange={handleValueChange}
          disabled={disabled}
          defaultValue={defaultValue}
        >
          {children}
        </ShadcnSelect>
      );
    }

    // Otherwise, use the options API (simple API)
    return (
      <ShadcnSelect
        value={value}
        onValueChange={handleValueChange}
        disabled={disabled}
        defaultValue={defaultValue}
      >
        <SelectTrigger
          ref={ref}
          className={cn(
            selectVariants({ variant, size }),
            className
          )}
          {...props}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options && options.length > 0 ? (
            options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </SelectItem>
            ))
          ) : (
            <SelectGroup>
              <SelectLabel className="text-muted-foreground">No options available</SelectLabel>
            </SelectGroup>
          )}
        </SelectContent>
      </ShadcnSelect>
    );
  }
);

Select.displayName = "Select";

export { Select, selectVariants };
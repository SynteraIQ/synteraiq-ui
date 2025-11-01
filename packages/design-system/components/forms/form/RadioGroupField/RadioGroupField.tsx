import { RadioGroup, RadioGroupItem, Label } from '../../../../shadcn';

export interface RadioOption {
    value: string;
    label: string;
}

export interface RadioGroupFieldProps {
    /** Current selected value */
    value: string;
    /** Callback when value changes */
    onValueChange: (value: string) => void;
    /** Array of radio options */
    options: RadioOption[];
    /** Field label */
    label?: string;
    /** Description text */
    description?: string;
    /** Is field required */
    required?: boolean;
    /** Is field disabled */
    disabled?: boolean;
    /** Layout direction */
    direction?: 'horizontal' | 'vertical';
    /** Error message */
    error?: string;
    /** Field name for ID generation */
    name?: string;
}

/**
 * RadioGroupField - A styled radio button group component
 *
 * Features:
 * - Horizontal or vertical layout
 * - Label and description support
 * - Required field indicator
 * - Error display
 * - Disabled state
 *
 * @example
 * ```tsx
 * <RadioGroupField
 *   value={selectedValue}
 *   onValueChange={setSelectedValue}
 *   options={[
 *     { value: 'roles', label: 'Business Roles' },
 *     { value: 'users', label: 'Specific Users' }
 *   ]}
 *   label="Assign Approvers By"
 *   direction="horizontal"
 * />
 * ```
 */
export function RadioGroupField({
    value,
    onValueChange,
    options,
    label,
    description,
    required = false,
    disabled = false,
    direction = 'horizontal',
    error,
    name = 'radio-group'
}: RadioGroupFieldProps) {
    return (
        <div className="space-y-2">
            {label && (
                <label className="text-sm font-medium text-foreground block">
                    {label}
                    {required && <span className="text-destructive ml-1">*</span>}
                </label>
            )}

            {description && (
                <p className="text-xs text-muted-foreground">
                    {description}
                </p>
            )}

            <RadioGroup
                value={value}
                onValueChange={onValueChange}
                disabled={disabled}
                className={direction === 'horizontal' ? 'flex flex-row gap-6' : 'flex flex-col gap-3'}
            >
                {options.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                        <RadioGroupItem
                            value={option.value}
                            id={`${name}-${option.value}`}
                        />
                        <Label
                            htmlFor={`${name}-${option.value}`}
                            className="text-sm font-normal cursor-pointer"
                        >
                            {option.label}
                        </Label>
                    </div>
                ))}
            </RadioGroup>

            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
        </div>
    );
}

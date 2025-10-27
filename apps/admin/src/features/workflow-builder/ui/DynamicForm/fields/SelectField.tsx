import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { BaseFieldProps } from './field.types';

/**
 * SelectField - Dropdown select field component
 *
 * Features:
 * - Single selection from predefined options
 * - Configurable options via schema
 * - Required field validation
 * - Error display
 */
export function SelectField({
    fieldName,
    fieldSchema,
    value,
    error,
    onChange,
    onBlur
}: BaseFieldProps) {
    const isDisabled = fieldSchema.ui?.disabled;
    const options = fieldSchema.options || [];

    return (
        <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
                {fieldSchema.label}
                {fieldSchema.required && <span className="text-destructive ml-1">*</span>}
            </label>
            {fieldSchema.description && (
                <p className="text-xs text-muted-foreground mb-2">
                    {fieldSchema.description}
                </p>
            )}

            <Select
                value={value as string || ''}
                onValueChange={(newValue) => onChange(newValue)}
                disabled={isDisabled}
            >
                <SelectTrigger className="w-full">
                    <SelectValue placeholder={fieldSchema.ui?.placeholder || `Select ${fieldSchema.label.toLowerCase()}...`} />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem
                            key={String(option.value)}
                            value={String(option.value)}
                        >
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
        </div>
    );
}

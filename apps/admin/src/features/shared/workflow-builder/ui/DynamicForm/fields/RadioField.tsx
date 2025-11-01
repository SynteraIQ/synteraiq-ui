import { RadioGroupField } from '@synteraiq/design-system';
import { BaseFieldProps } from './field.types';

/**
 * RadioField - Radio button group field component
 *
 * Features:
 * - Single selection from predefined options
 * - Configurable options via schema
 * - Required field validation
 * - Error display
 * - Better UX than dropdowns for 2-4 options
 * - Uses RadioGroupField from design system
 */
export function RadioField({
    fieldName,
    fieldSchema,
    value,
    error,
    onChange,
    onBlur
}: BaseFieldProps) {
    const isDisabled = fieldSchema.ui?.disabled;
    const options = fieldSchema.options || [];

    // Convert schema options to RadioGroupField format
    const radioOptions = options.map((option) => ({
        value: String(option.value),
        label: option.label,
    }));

    return (
        <RadioGroupField
            name={fieldName}
            value={value as string || ''}
            onValueChange={(newValue) => onChange(newValue)}
            options={radioOptions}
            label={fieldSchema.label}
            description={fieldSchema.description}
            required={fieldSchema.required}
            disabled={isDisabled}
            direction="horizontal"
            error={error}
        />
    );
}

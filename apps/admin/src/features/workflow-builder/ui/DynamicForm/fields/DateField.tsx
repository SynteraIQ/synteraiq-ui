import { Label } from '@synteraiq/design-system';
import { BaseFieldProps } from './field.types';
import { CalendarPicker } from '../../CalendarPicker/CalendarPicker';

/**
 * DateField - Date picker field for forms
 */
export function DateField({ fieldName, fieldSchema, value, error, onChange, onBlur }: BaseFieldProps) {
    const handleChange = (date: Date | undefined) => {
        onChange(date ? date.toISOString() : undefined);
        onBlur?.();
    };

    return (
        <div className="space-y-2">
            <Label htmlFor={fieldName}>
                {fieldSchema.label}
                {fieldSchema.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            {fieldSchema.description && (
                <p className="text-xs text-muted-foreground">{fieldSchema.description}</p>
            )}
            <CalendarPicker
                value={value as Date | string | undefined}
                onChange={handleChange}
                placeholder={fieldSchema.ui?.placeholder || 'Select date'}
                disabled={fieldSchema.ui?.disabled}
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    );
}



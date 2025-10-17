import { Input } from '@synteraiq/design-system';
import { BaseFieldProps } from './field.types';

/**
 * NumberField - Renders number input fields with min/max validation support
 */
export function NumberField({
    fieldName,
    fieldSchema,
    value,
    error,
    onChange,
    onBlur
}: BaseFieldProps) {
    const isDisabled = fieldSchema.ui?.disabled;

    return (
        <div key={fieldName}>
            <label className="text-sm font-medium text-foreground mb-2 block">
                {fieldSchema.label}
                {fieldSchema.required && <span className="text-destructive ml-1">*</span>}
            </label>
            {fieldSchema.description && (
                <p className="text-xs text-muted-foreground mb-2">
                    {fieldSchema.description}
                </p>
            )}
            <Input
                type="number"
                value={value as number || ''}
                onChange={(e) => {
                    const numValue = e.target.value === '' ? '' : Number(e.target.value);
                    onChange(numValue);
                }}
                onBlur={onBlur}
                placeholder={fieldSchema.ui?.placeholder || `Enter ${fieldSchema.label.toLowerCase()}...`}
                disabled={isDisabled}
                min={fieldSchema.validation?.min}
                max={fieldSchema.validation?.max}
                className="text-sm"
            />
            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
        </div>
    );
}


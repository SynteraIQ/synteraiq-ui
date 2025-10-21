import { BaseFieldProps } from './field.types';

/**
 * BooleanField - Renders checkbox input fields
 */
export function BooleanField({
    fieldName,
    fieldSchema,
    value,
    error,
    onChange,
    onBlur
}: BaseFieldProps) {
    const isDisabled = fieldSchema.ui?.disabled;

    return (
        <div key={fieldName} className="flex items-start gap-2">
            <input
                type="checkbox"
                id={fieldName}
                checked={value as boolean || false}
                onChange={(e) => onChange(e.target.checked)}
                onBlur={onBlur}
                disabled={isDisabled}
                className="mt-1 h-4 w-4 rounded border-input"
            />
            <div className="flex-1">
                <label htmlFor={fieldName} className="text-sm font-medium text-foreground cursor-pointer">
                    {fieldSchema.label}
                    {fieldSchema.required && <span className="text-destructive ml-1">*</span>}
                </label>
                {fieldSchema.description && (
                    <p className="text-xs text-muted-foreground mt-1">
                        {fieldSchema.description}
                    </p>
                )}
                {error && <p className="text-xs text-destructive mt-1">{error}</p>}
            </div>
        </div>
    );
}


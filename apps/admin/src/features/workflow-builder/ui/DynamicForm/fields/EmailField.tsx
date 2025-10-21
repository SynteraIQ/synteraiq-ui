import { Input } from '@synteraiq/design-system';
import { BaseFieldProps } from './field.types';

/**
 * EmailField - Renders email input fields with email validation
 */
export function EmailField({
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
                type="email"
                value={value as string || ''}
                onChange={(e) => onChange(e.target.value)}
                onBlur={onBlur}
                placeholder={fieldSchema.ui?.placeholder || `Enter ${fieldSchema.label.toLowerCase()}...`}
                disabled={isDisabled}
                className="text-sm"
            />
            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
        </div>
    );
}


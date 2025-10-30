import { Input, Label } from '@synteraiq/design-system';
import { BaseFieldProps } from './field.types';

/**
 * TimeField - Time input field for forms
 */
export function TimeField({ fieldName, fieldSchema, value, error, onChange, onBlur }: BaseFieldProps) {
    return (
        <div className="space-y-2">
            <Label htmlFor={fieldName}>
                {fieldSchema.label}
                {fieldSchema.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            {fieldSchema.description && (
                <p className="text-xs text-muted-foreground">{fieldSchema.description}</p>
            )}
            <Input
                id={fieldName}
                type="time"
                value={(value as string) || ''}
                onChange={(e) => onChange(e.target.value)}
                onBlur={onBlur}
                placeholder={fieldSchema.ui?.placeholder}
                disabled={fieldSchema.ui?.disabled}
                className="h-9"
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    );
}



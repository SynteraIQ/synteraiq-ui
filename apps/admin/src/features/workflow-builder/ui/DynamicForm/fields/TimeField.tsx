import { Input, Label } from '@synteraiq/design-system';
import { Clock } from 'lucide-react';
import { BaseFieldProps } from './field.types';

/**
 * TimeField - Time input field for forms
 */
export function TimeField({ fieldName, fieldSchema, value, error, onChange, onBlur }: BaseFieldProps) {
    const handleIconClick = () => {
        const input = document.getElementById(fieldName) as HTMLInputElement;
        if (input && !fieldSchema.ui?.disabled) {
            input.showPicker?.();
        }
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
            <div className="relative">
                <Input
                    id={fieldName}
                    type="time"
                    value={(value as string) || ''}
                    onChange={(e) => onChange(e.target.value)}
                    onBlur={onBlur}
                    placeholder={fieldSchema.ui?.placeholder}
                    disabled={fieldSchema.ui?.disabled}
                    className="h-9 pr-10 [&::-webkit-calendar-picker-indicator]:opacity-0"
                />
                <Clock
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground cursor-pointer"
                    onClick={handleIconClick}
                />
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    );
}



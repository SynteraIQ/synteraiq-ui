import { Input, Select } from '@synteraiq/design-system';
import { BaseFieldProps } from './field.types';

/**
 * StringField - Renders string input fields with support for textarea and select variants
 */
export function StringField({
    fieldName,
    fieldSchema,
    value,
    error,
    onChange,
    onBlur
}: BaseFieldProps) {
    const isDisabled = fieldSchema.ui?.disabled;

    // Textarea variant
    if (fieldSchema.ui?.widget === 'textarea') {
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
                <textarea
                    value={value as string || ''}
                    onChange={(e) => onChange(e.target.value)}
                    onBlur={onBlur}
                    placeholder={fieldSchema.ui?.placeholder || `Enter ${fieldSchema.label.toLowerCase()}...`}
                    disabled={isDisabled}
                    className="w-full px-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-y min-h-[80px]"
                />
                {error && <p className="text-xs text-destructive mt-1">{error}</p>}
            </div>
        );
    }

    // Select variant
    if (fieldSchema.ui?.widget === 'select' && fieldSchema.ui?.options) {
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
                <Select
                    options={fieldSchema.ui.options.map(opt => ({
                        value: String(opt.value),
                        label: opt.label,
                    }))}
                    value={String(value || '')}
                    onValueChange={(val) => onChange(val)}
                    placeholder={fieldSchema.ui?.placeholder || `Select ${fieldSchema.label.toLowerCase()}...`}
                    disabled={isDisabled}
                />
                {error && <p className="text-xs text-destructive mt-1">{error}</p>}
            </div>
        );
    }

    // Default text input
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


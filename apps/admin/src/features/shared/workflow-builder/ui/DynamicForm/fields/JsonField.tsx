import { useState } from 'react';
import { BaseFieldProps } from './field.types';

/**
 * JsonField - Renders JSON input fields with real-time validation
 */
export function JsonField({
    fieldName,
    fieldSchema,
    value,
    error,
    onChange,
    onBlur
}: BaseFieldProps) {
    const isDisabled = fieldSchema.ui?.disabled;
    const [syntaxError, setSyntaxError] = useState<string | null>(null);

    /**
     * Handle JSON input change with validation
     */
    const handleChange = (inputValue: string) => {
        onChange(inputValue);

        // Clear syntax error if input is empty
        if (!inputValue.trim()) {
            setSyntaxError(null);
            return;
        }

        // Validate JSON syntax
        try {
            JSON.parse(inputValue);
            setSyntaxError(null);
        } catch (err) {
            if (err instanceof Error) {
                setSyntaxError(err.message);
            } else {
                setSyntaxError('Invalid JSON syntax');
            }
        }
    };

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
                onChange={(e) => handleChange(e.target.value)}
                onBlur={onBlur}
                placeholder={fieldSchema.ui?.placeholder || `Enter ${fieldSchema.label.toLowerCase()}...`}
                disabled={isDisabled}
                className="w-full px-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-y min-h-[100px] font-mono"
            />
            {syntaxError && (
                <p className="text-xs text-amber-600 mt-1">
                    ⚠️ {syntaxError}
                </p>
            )}
            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
        </div>
    );
}


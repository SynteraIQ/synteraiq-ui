import { useState, useEffect } from 'react';
import { Button } from '@synteraiq/design-system';
import { DynamicFormProps } from './dynamic-form.types';
import { validateField, validateForm, hasErrors } from '../../utils/field-validator';
import { DataFieldSchema } from '../../model/workflow-schema.types';
import {
    StringField,
    NumberField,
    EmailField,
    BooleanField,
    SelectField,
    RadioField,
    FetchField,
    MultiselectField,
    DateField,
    TimeField,
    UrlField,
    JsonField,
} from './fields';

/**
 * DynamicForm - A schema-driven form component that auto-generates fields
 * 
 * Features:
 * - Renders form fields based on NodeDataSchema
 * - Custom validation based on DataFieldSchema rules
 * - Inline error display below each field
 * - Supports string, number, boolean, email, url, json, select, radio, multiselect, date, time, and user field types
 */
export function DynamicForm({
    dataSchema,
    initialData,
    onSave,
    onCancel,
}: DynamicFormProps) {
    const [formData, setFormData] = useState<Record<string, unknown>>(initialData);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    // Update form data when initialData changes
    useEffect(() => {
        setFormData(initialData);
    }, [initialData]);

    /**
     * Handle field value change
     */
    const handleFieldChange = (fieldName: string, value: unknown, fieldSchema: DataFieldSchema) => {
        const newFormData = { ...formData, [fieldName]: value };
        setFormData(newFormData);

        // Validate field on change if it has been touched
        if (touched[fieldName]) {
            const error = validateField(fieldName, value, fieldSchema, newFormData);
            setErrors(prev => {
                const newErrors = { ...prev };
                if (error) {
                    newErrors[fieldName] = error;
                } else {
                    delete newErrors[fieldName];
                }
                return newErrors;
            });
        }
    };

    /**
     * Handle field blur - validate the field
     */
    const handleFieldBlur = (fieldName: string, fieldSchema: DataFieldSchema) => {
        setTouched(prev => ({ ...prev, [fieldName]: true }));

        const value = formData[fieldName];
        const error = validateField(fieldName, value, fieldSchema, formData);

        setErrors(prev => {
            const newErrors = { ...prev };
            if (error) {
                newErrors[fieldName] = error;
            } else {
                delete newErrors[fieldName];
            }
            return newErrors;
        });
    };

    /**
     * Handle form submission
     */
    const handleSubmit = () => {
        // Validate all fields
        const validationErrors = validateForm(formData, dataSchema);
        setErrors(validationErrors);

        // Mark all fields as touched
        const allTouched = Object.keys(dataSchema.fields).reduce((acc, fieldName) => {
            acc[fieldName] = true;
            return acc;
        }, {} as Record<string, boolean>);
        setTouched(allTouched);

        // If no errors, call onSave
        if (!hasErrors(validationErrors)) {
            onSave(formData);
        }
    };

    /**
     * Render a single form field based on its type
     */
    const renderField = (fieldName: string, fieldSchema: DataFieldSchema) => {
        const value = formData[fieldName];
        const error = touched[fieldName] ? errors[fieldName] : undefined;
        const isHidden = fieldSchema.ui?.hidden;

        // Check if field is hidden
        if (isHidden) {
            return null;
        }

        // Check conditional visibility
        if (fieldSchema.ui?.visibleWhen) {
            const { field, value: expectedValue } = fieldSchema.ui.visibleWhen;
            const currentValue = formData[field];

            // Hide field if condition is not met
            if (currentValue !== expectedValue) {
                return null;
            }
        }

        // Common props for all field components
        const fieldProps = {
            fieldName,
            fieldSchema,
            value,
            error,
            onChange: (newValue: unknown) => handleFieldChange(fieldName, newValue, fieldSchema),
            onBlur: () => handleFieldBlur(fieldName, fieldSchema),
        };

        // Render based on field type
        switch (fieldSchema.type) {
            case 'string':
                return <StringField {...fieldProps} />;

            case 'number':
                return <NumberField {...fieldProps} />;

            case 'email':
                return <EmailField {...fieldProps} />;

            case 'boolean':
                return <BooleanField {...fieldProps} />;

            case 'select':
                return <SelectField {...fieldProps} />;

            case 'radio':
                return <RadioField {...fieldProps} />;

            case 'user':
                return <FetchField {...fieldProps} />;

            case 'multiselect':
                return <MultiselectField {...fieldProps} />;

            case 'date':
                return <DateField {...fieldProps} />;

            case 'time':
                return <TimeField {...fieldProps} />;

            case 'url':
                return <UrlField {...fieldProps} />;

            case 'json':
                return <JsonField {...fieldProps} />;

            default:
                return (
                    <div key={fieldName}>
                        <p className="text-sm text-muted-foreground italic">
                            Unsupported field type: {fieldSchema.type}
                        </p>
                    </div>
                );
        }
    };

    return (
        <div className="space-y-4 py-4">
            {/* Render all fields */}
            {Object.entries(dataSchema.fields).map(([fieldName, fieldSchema]) => (
                <div key={fieldName} className="px-1">
                    {renderField(fieldName, fieldSchema)}
                </div>
            ))}

            {/* Action buttons */}
            <div className="flex justify-end gap-2 pt-4">
                <Button
                    size="sm"
                    variant="outline"
                    onClick={onCancel}
                >
                    Cancel
                </Button>
                <Button
                    size="sm"
                    onClick={handleSubmit}
                >
                    Save
                </Button>
            </div>
        </div>
    );
}


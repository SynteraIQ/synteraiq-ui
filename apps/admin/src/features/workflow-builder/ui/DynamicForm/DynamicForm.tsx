import { useState, useEffect } from 'react';
import { Button, Input, Select } from '@synteraiq/design-system';
import { DynamicFormProps } from './dynamic-form.types';
import { validateField, validateForm, hasErrors } from '../../utils/field-validator';
import { DataFieldSchema } from '../../model/workflow-schema.types';
import { useFetchUsers } from '@/src/features/users/api/use-fetch-users';
import { User } from '@synteraiq/compliance-iq';

/**
 * DynamicForm - A schema-driven form component that auto-generates fields
 * 
 * Features:
 * - Renders form fields based on NodeDataSchema
 * - Custom validation based on DataFieldSchema rules
 * - Inline error display below each field
 * - Supports string, number, boolean, email, and user field types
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
    const { data: usersResponse, isLoading: isLoadingUsers, isError: isUsersError } = useFetchUsers();

    const users = usersResponse?.data || [];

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
            const error = validateField(fieldName, value, fieldSchema);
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
        const error = validateField(fieldName, value, fieldSchema);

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
        const isDisabled = fieldSchema.ui?.disabled;

        if (isHidden) {
            return null;
        }

        // Render based on field type
        switch (fieldSchema.type) {
            case 'string':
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
                                onChange={(e) => handleFieldChange(fieldName, e.target.value, fieldSchema)}
                                onBlur={() => handleFieldBlur(fieldName, fieldSchema)}
                                placeholder={fieldSchema.ui?.placeholder || `Enter ${fieldSchema.label.toLowerCase()}...`}
                                disabled={isDisabled}
                                className="w-full px-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-y min-h-[80px]"
                            />
                            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
                        </div>
                    );
                }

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
                                onValueChange={(val) => handleFieldChange(fieldName, val, fieldSchema)}
                                placeholder={fieldSchema.ui?.placeholder || `Select ${fieldSchema.label.toLowerCase()}...`}
                                disabled={isDisabled}
                            />
                            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
                        </div>
                    );
                }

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
                            onChange={(e) => handleFieldChange(fieldName, e.target.value, fieldSchema)}
                            onBlur={() => handleFieldBlur(fieldName, fieldSchema)}
                            placeholder={fieldSchema.ui?.placeholder || `Enter ${fieldSchema.label.toLowerCase()}...`}
                            disabled={isDisabled}
                            className="text-sm"
                        />
                        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
                    </div>
                );

            case 'number':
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
                                handleFieldChange(fieldName, numValue, fieldSchema);
                            }}
                            onBlur={() => handleFieldBlur(fieldName, fieldSchema)}
                            placeholder={fieldSchema.ui?.placeholder || `Enter ${fieldSchema.label.toLowerCase()}...`}
                            disabled={isDisabled}
                            min={fieldSchema.validation?.min}
                            max={fieldSchema.validation?.max}
                            className="text-sm"
                        />
                        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
                    </div>
                );

            case 'email':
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
                            onChange={(e) => handleFieldChange(fieldName, e.target.value, fieldSchema)}
                            onBlur={() => handleFieldBlur(fieldName, fieldSchema)}
                            placeholder={fieldSchema.ui?.placeholder || `Enter ${fieldSchema.label.toLowerCase()}...`}
                            disabled={isDisabled}
                            className="text-sm"
                        />
                        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
                    </div>
                );

            case 'boolean':
                return (
                    <div key={fieldName} className="flex items-start gap-2">
                        <input
                            type="checkbox"
                            id={fieldName}
                            checked={value as boolean || false}
                            onChange={(e) => handleFieldChange(fieldName, e.target.checked, fieldSchema)}
                            onBlur={() => handleFieldBlur(fieldName, fieldSchema)}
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

            case 'user':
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

                        {isLoadingUsers && (
                            <div className="text-sm text-muted-foreground py-2">
                                Loading users...
                            </div>
                        )}

                        {isUsersError && (
                            <div className="text-sm text-destructive py-2">
                                Failed to load users
                            </div>
                        )}

                        {!isLoadingUsers && !isUsersError && (
                            <Select
                                options={users.map((user: User) => ({
                                    value: user.id,
                                    label: user.full_name,
                                }))}
                                placeholder={fieldSchema.ui?.placeholder || `Select ${fieldSchema.label.toLowerCase()}...`}
                                value={(value as User)?.id || ''}
                                onValueChange={(userId) => {
                                    const selectedUser = users.find((u: User) => u.id === userId);
                                    handleFieldChange(fieldName, selectedUser, fieldSchema);
                                }}
                                disabled={isDisabled}
                            />
                        )}
                        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
                    </div>
                );

            case 'approvers':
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

                        {isLoadingUsers && (
                            <div className="text-sm text-muted-foreground py-2">
                                Loading users...
                            </div>
                        )}

                        {isUsersError && (
                            <div className="text-sm text-destructive py-2">
                                Failed to load users
                            </div>
                        )}

                        {!isLoadingUsers && !isUsersError && (
                            <Select
                                options={users.map((user: User) => ({
                                    value: user.id,
                                    label: user.full_name,
                                }))}
                                placeholder={fieldSchema.ui?.placeholder || `Select ${fieldSchema.label.toLowerCase()}...`}
                                value={(value as User)?.id || ''}
                                onValueChange={(userId) => {
                                    const selectedUser = users.find((u: User) => u.id === userId);
                                    handleFieldChange(fieldName, selectedUser, fieldSchema);
                                }}
                                disabled={isDisabled}
                            />
                        )}
                        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
                    </div>
                );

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
            {Object.entries(dataSchema.fields).map(([fieldName, fieldSchema]) =>
                renderField(fieldName, fieldSchema)
            )}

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


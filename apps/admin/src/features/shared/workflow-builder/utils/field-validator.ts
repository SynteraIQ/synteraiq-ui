import { DataFieldSchema, NodeDataSchema } from '../model/workflow-schema.types';

/**
 * Checks if validation should be applied based on requiredWhen condition
 * 
 * @param fieldSchema - The schema definition for the field
 * @param data - The complete form data
 * @returns True if validation should be applied
 */
function shouldValidateField(
    fieldSchema: DataFieldSchema,
    data: Record<string, unknown>
): boolean {
    // If no requiredWhen condition, always validate
    if (!fieldSchema.validation?.requiredWhen) {
        return true;
    }

    const { field, value } = fieldSchema.validation.requiredWhen;
    
    // Only validate if the condition is met
    return data[field] === value;
}

/**
 * Validates a single field against its schema definition
 * 
 * @param fieldName - The name of the field being validated
 * @param value - The current value of the field
 * @param schema - The schema definition for this field
 * @param allData - Complete form data for checking requiredWhen conditions (optional)
 * @returns Error message if validation fails, null if valid
 */
export function validateField(
    fieldName: string,
    value: unknown,
    schema: DataFieldSchema,
    allData?: Record<string, unknown>
): string | null {
    // Check if field should be treated as required due to requiredWhen condition
    const isConditionallyRequired = schema.validation?.requiredWhen && allData
        ? allData[schema.validation.requiredWhen.field] === schema.validation.requiredWhen.value
        : false;
    
    // Check required fields (including conditionally required)
    if ((schema.required || isConditionallyRequired) && (value === undefined || value === null || value === '')) {
        return `${schema.label} is required`;
    }

    // Skip validation for optional empty fields
    if (!schema.required && !isConditionallyRequired && (value === undefined || value === null || value === '')) {
        return null;
    }

    // Type-specific validation for strings
    if (schema.type === 'string' && typeof value === 'string') {
        if (schema.validation?.minLength && value.length < schema.validation.minLength) {
            return `${schema.label} must be at least ${schema.validation.minLength} characters`;
        }
        if (schema.validation?.maxLength && value.length > schema.validation.maxLength) {
            return `${schema.label} must be at most ${schema.validation.maxLength} characters`;
        }
        if (schema.validation?.pattern) {
            const regex = new RegExp(schema.validation.pattern);
            if (!regex.test(value)) {
                return `${schema.label} format is invalid`;
            }
        }
        if (schema.validation?.enum && !schema.validation.enum.includes(value)) {
            return `${schema.label} must be one of: ${schema.validation.enum.join(', ')}`;
        }
    }

    // Type-specific validation for numbers
    if (schema.type === 'number') {
        const numValue = typeof value === 'string' ? parseFloat(value) : value;
        if (typeof numValue !== 'number' || isNaN(numValue)) {
            return `${schema.label} must be a valid number`;
        }
        if (schema.validation?.min !== undefined && numValue < schema.validation.min) {
            return `${schema.label} must be at least ${schema.validation.min}`;
        }
        if (schema.validation?.max !== undefined && numValue > schema.validation.max) {
            return `${schema.label} must be at most ${schema.validation.max}`;
        }
    }

    // Type-specific validation for arrays (multiselect fields)
    if (schema.type === 'multiselect' && Array.isArray(value)) {
        if (schema.validation?.minLength !== undefined && value.length < schema.validation.minLength) {
            return `${schema.label} must have at least ${schema.validation.minLength} item(s)`;
        }
        if (schema.validation?.maxLength !== undefined && value.length > schema.validation.maxLength) {
            return `${schema.label} must have at most ${schema.validation.maxLength} item(s)`;
        }
    }

    // Type-specific validation for email
    if (schema.type === 'email' && typeof value === 'string' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            return `${schema.label} must be a valid email address`;
        }
    }

    // Type-specific validation for boolean
    if (schema.type === 'boolean' && typeof value !== 'boolean') {
        return `${schema.label} must be true or false`;
    }

    // Type-specific validation for user object
    if (schema.type === 'user') {
        if (schema.required && !value) {
            return `${schema.label} is required`;
        }
        // Additional user object validation could be added here
    }

    // Type-specific validation for URL
    if (schema.type === 'url' && typeof value === 'string' && value) {
        try {
            new URL(value);
        } catch {
            return `${schema.label} must be a valid URL`;
        }
    }

    // Type-specific validation for JSON
    if (schema.type === 'json' && typeof value === 'string' && value) {
        try {
            JSON.parse(value);
        } catch (err) {
            return `${schema.label} must be valid JSON`;
        }
    }

    return null;
}

/**
 * Validates all fields in a form data object against the data schema
 * 
 * @param data - The form data to validate
 * @param dataSchema - The schema definition for the form
 * @returns Object mapping field names to error messages (empty if all valid)
 */
export function validateForm(
    data: Record<string, unknown>,
    dataSchema: NodeDataSchema
): Record<string, string> {
    const errors: Record<string, string> = {};

    // Validate each field defined in the schema
    Object.entries(dataSchema.fields).forEach(([fieldName, fieldSchema]) => {
        // Skip validation if conditional requirement is not met
        if (!shouldValidateField(fieldSchema, data)) {
            return;
        }
        
        const value = data[fieldName];
        const error = validateField(fieldName, value, fieldSchema, data);
        if (error) {
            errors[fieldName] = error;
        }
    });

    return errors;
}

/**
 * Checks if the form has any validation errors
 * 
 * @param errors - The errors object from validateForm
 * @returns True if there are any errors
 */
export function hasErrors(errors: Record<string, string>): boolean {
    return Object.keys(errors).length > 0;
}


import { DynamicFieldSchema, DynamicFormSchema } from '../types/field-schema';

function shouldValidateField(
  fieldSchema: DynamicFieldSchema,
  data: Record<string, unknown>
): boolean {
  if (!fieldSchema.validation?.requiredWhen) {
    return true;
  }

  const { field, value } = fieldSchema.validation.requiredWhen;
  return data[field] === value;
}

export function validateField(
  fieldName: string,
  value: unknown,
  schema: DynamicFieldSchema,
  allData?: Record<string, unknown>
): string | null {
  const isConditionallyRequired = schema.validation?.requiredWhen && allData
    ? allData[schema.validation.requiredWhen.field] === schema.validation.requiredWhen.value
    : false;

  if ((schema.required || isConditionallyRequired) && (value === undefined || value === null || value === '')) {
    return `${schema.label} is required`;
  }

  if (!schema.required && !isConditionallyRequired && (value === undefined || value === null || value === '')) {
    return null;
  }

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

  if (schema.type === 'number') {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (typeof numValue !== 'number' || Number.isNaN(numValue)) {
      return `${schema.label} must be a valid number`;
    }
    if (schema.validation?.min !== undefined && numValue < schema.validation.min) {
      return `${schema.label} must be at least ${schema.validation.min}`;
    }
    if (schema.validation?.max !== undefined && numValue > schema.validation.max) {
      return `${schema.label} must be at most ${schema.validation.max}`;
    }
  }

  if (schema.type === 'multiselect' && Array.isArray(value)) {
    if (schema.validation?.minLength !== undefined && value.length < schema.validation.minLength) {
      return `${schema.label} must have at least ${schema.validation.minLength} item(s)`;
    }
    if (schema.validation?.maxLength !== undefined && value.length > schema.validation.maxLength) {
      return `${schema.label} must have at most ${schema.validation.maxLength} item(s)`;
    }
  }

  if (schema.type === 'email' && typeof value === 'string' && value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return `${schema.label} must be a valid email address`;
    }
  }

  if (schema.type === 'boolean' && typeof value !== 'boolean') {
    return `${schema.label} must be true or false`;
  }

  if (schema.type === 'url' && typeof value === 'string' && value) {
    try {
      new URL(value);
    } catch {
      return `${schema.label} must be a valid URL`;
    }
  }

  if (schema.type === 'json' && typeof value === 'string' && value) {
    try {
      JSON.parse(value);
    } catch {
      return `${schema.label} must be valid JSON`;
    }
  }

  return null;
}

export function validateForm(
  data: Record<string, unknown>,
  dataSchema: DynamicFormSchema
): Record<string, string> {
  const errors: Record<string, string> = {};

  Object.entries(dataSchema.fields).forEach(([fieldName, fieldSchema]) => {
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

export function hasErrors(errors: Record<string, string>): boolean {
  return Object.keys(errors).length > 0;
}

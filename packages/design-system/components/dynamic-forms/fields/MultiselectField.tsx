'use client';

import React, { useMemo } from 'react';
import { FormField } from '../../forms/form/FormField';
import { DynamicFieldProps } from './field.types';
import { MultiSelector } from '../../../ui/MultiSelector';

export function MultiselectField({
  fieldName,
  fieldSchema,
  value,
  error,
  onChange,
}: DynamicFieldProps) {
  const isDisabled = fieldSchema.ui?.disabled;
  const placeholder = fieldSchema.ui?.placeholder || `Select ${fieldSchema.label.toLowerCase()}...`;

  const options = useMemo(() => {
    if (fieldSchema.options && fieldSchema.options.length > 0) {
      return fieldSchema.options;
    }
    if (fieldSchema.ui?.options && fieldSchema.ui.options.length > 0) {
      return fieldSchema.ui.options;
    }
    return [];
  }, [fieldSchema.options, fieldSchema.ui?.options]);

  const currentValues = Array.isArray(value)
    ? value.map((item) => String(item))
    : [];

  return (
    <FormField
      id={fieldName}
      label={fieldSchema.label}
      optional={!fieldSchema.required}
      error={error}
      helpText={fieldSchema.description}
    >
      <MultiSelector
        options={options.map((option) => ({
          value: String(option.value),
          label: option.label,
        }))}
        value={currentValues}
        onChange={(selectedValues) => onChange(selectedValues)}
        placeholder={placeholder}
        disabled={isDisabled}
      />
    </FormField>
  );
}

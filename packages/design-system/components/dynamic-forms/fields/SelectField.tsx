'use client';

import React, { useMemo } from 'react';
import { Select } from '../../shared/ui';
import { FormField } from '../../forms/form/FormField';
import { DynamicFieldProps } from './field.types';

export function SelectField({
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

  return (
    <FormField
      id={fieldName}
      label={fieldSchema.label}
      optional={!fieldSchema.required}
      error={error}
      helpText={fieldSchema.description}
    >
      <Select
        options={options.map((option) => ({
          value: String(option.value),
          label: option.label,
        }))}
        value={value === undefined || value === null ? '' : String(value)}
        onValueChange={(selectedValue) => onChange(selectedValue)}
        placeholder={placeholder}
        disabled={isDisabled}
      />
    </FormField>
  );
}

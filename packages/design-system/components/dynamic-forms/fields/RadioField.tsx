'use client';

import React, { useMemo } from 'react';
import { FormField } from '../../forms/form/FormField';
import { RadioGroupField } from '../../forms/form/RadioGroupField/RadioGroupField';
import { DynamicFieldProps } from './field.types';

export function RadioField({
  fieldName,
  fieldSchema,
  value,
  error,
  onChange,
}: DynamicFieldProps) {
  const isDisabled = fieldSchema.ui?.disabled;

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
      <RadioGroupField
        value={value === undefined || value === null ? '' : String(value)}
        onValueChange={onChange}
        options={options.map((option) => ({
          value: String(option.value),
          label: option.label,
        }))}
        required={fieldSchema.required}
        disabled={isDisabled}
        name={fieldName}
        error={error}
      />
    </FormField>
  );
}

'use client';

import React from 'react';
import { Input } from '../../shared/ui';
import { FormField } from '../../forms/form/FormField';
import { DynamicFieldProps } from './field.types';

export function NumberField({
  fieldName,
  fieldSchema,
  value,
  error,
  onChange,
  onBlur,
}: DynamicFieldProps) {
  const isDisabled = fieldSchema.ui?.disabled;
  const placeholder = fieldSchema.ui?.placeholder || `Enter ${fieldSchema.label.toLowerCase()}...`;

  return (
    <FormField
      id={fieldName}
      label={fieldSchema.label}
      optional={!fieldSchema.required}
      error={error}
      helpText={fieldSchema.description}
    >
      <Input
        id={fieldName}
        type="number"
        value={value === undefined || value === null ? '' : value as number}
        onChange={(event) => {
          const rawValue = event.target.value;
          onChange(rawValue === '' ? '' : Number(rawValue));
        }}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={isDisabled}
        min={fieldSchema.validation?.min}
        max={fieldSchema.validation?.max}
        className="text-sm"
      />
    </FormField>
  );
}

'use client';

import React from 'react';
import { Input } from '../../shared/ui';
import { FormField } from '../../forms/form/FormField';
import { DynamicFieldProps } from './field.types';

export function EmailField({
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
        type="email"
        value={(value as string) ?? ''}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={isDisabled}
        className="text-sm"
      />
    </FormField>
  );
}

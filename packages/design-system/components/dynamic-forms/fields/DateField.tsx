'use client';

import React from 'react';
import { Input } from '../../shared/ui';
import { FormField } from '../../forms/form/FormField';
import { DynamicFieldProps } from './field.types';

export function DateField({
  fieldName,
  fieldSchema,
  value,
  error,
  onChange,
  onBlur,
}: DynamicFieldProps) {
  const isDisabled = fieldSchema.ui?.disabled;
  const placeholder = fieldSchema.ui?.placeholder || 'Select date';

  const formattedValue = React.useMemo(() => {
    if (!value) {
      return '';
    }
    if (typeof value === 'string') {
      return value.length > 10 ? value.slice(0, 10) : value;
    }
    if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
    }
    return '';
  }, [value]);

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
        type="date"
        value={formattedValue}
        onChange={(event) => {
          const nextValue = event.target.value;
          onChange(nextValue ? new Date(nextValue).toISOString() : '');
        }}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={isDisabled}
        className="text-sm"
      />
    </FormField>
  );
}

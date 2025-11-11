'use client';

import React from 'react';
import { Input } from '../../shared/ui';
import { FormField } from '../../forms/form/FormField';
import { DynamicFieldProps } from './field.types';

export function TimeField({
  fieldName,
  fieldSchema,
  value,
  error,
  onChange,
  onBlur,
}: DynamicFieldProps) {
  const isDisabled = fieldSchema.ui?.disabled;
  const placeholder = fieldSchema.ui?.placeholder || 'Select time';

  const formattedValue = React.useMemo(() => {
    if (!value) {
      return '';
    }
    if (typeof value === 'string') {
      return value.length > 5 ? value.slice(0, 5) : value;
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
        type="time"
        value={formattedValue}
        onChange={(event) => {
          const nextValue = event.target.value;
          onChange(nextValue);
        }}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={isDisabled}
        className="text-sm"
      />
    </FormField>
  );
}

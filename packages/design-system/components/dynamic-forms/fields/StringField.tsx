'use client';

import React from 'react';
import { Input, TextArea } from '../../shared/ui';
import { FormField } from '../../forms/form/FormField';
import { DynamicFieldProps } from './field.types';

export function StringField({
  fieldName,
  fieldSchema,
  value,
  error,
  onChange,
  onBlur,
}: DynamicFieldProps) {
  const isDisabled = fieldSchema.ui?.disabled;
  const placeholder = fieldSchema.ui?.placeholder || `Enter ${fieldSchema.label.toLowerCase()}...`;

  if (fieldSchema.ui?.widget === 'textarea') {
    return (
      <FormField
        id={fieldName}
        label={fieldSchema.label}
        optional={!fieldSchema.required}
        error={error}
        helpText={fieldSchema.description}
      >
        <TextArea
          id={fieldName}
          value={(value as string) ?? ''}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={isDisabled}
          className="min-h-[96px] text-sm"
        />
      </FormField>
    );
  }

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

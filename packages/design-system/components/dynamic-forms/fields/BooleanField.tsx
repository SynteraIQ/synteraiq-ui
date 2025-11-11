'use client';

import React from 'react';
import { Switch } from '../../shared/ui';
import { FormField } from '../../forms/form/FormField';
import { DynamicFieldProps } from './field.types';

export function BooleanField({
  fieldName,
  fieldSchema,
  value,
  error,
  onChange,
  onBlur,
}: DynamicFieldProps) {
  const isDisabled = fieldSchema.ui?.disabled;

  return (
    <FormField
      id={fieldName}
      label={fieldSchema.label}
      optional={!fieldSchema.required}
      error={error}
      helpText={fieldSchema.description}
    >
      <div className="flex items-center gap-2">
        <Switch
          id={fieldName}
          checked={Boolean(value)}
          onCheckedChange={(checked: boolean) => {
            onChange(checked);
            onBlur();
          }}
          disabled={isDisabled}
        />
        <span className="text-xs text-muted-foreground">
          {fieldSchema.ui?.placeholder}
        </span>
      </div>
    </FormField>
  );
}

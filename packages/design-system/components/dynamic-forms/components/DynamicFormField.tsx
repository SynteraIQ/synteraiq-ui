'use client';

import React, { useEffect } from 'react';
import { DynamicInput } from '../DynamicInput';
import { DynamicFieldSchema } from '../types/field-schema';
import { useDynamicFormContext } from '../context/DynamicFormContext';

export interface DynamicFormFieldProps {
  name: string;
  schema: DynamicFieldSchema;
  children?: React.ReactNode | ((args: {
    value: unknown;
    error?: string;
    onChange: (value: unknown) => void;
    onBlur: () => void;
  }) => React.ReactNode);
  initialValue?: unknown;
}

export function DynamicFormField({ name, schema, children, initialValue }: DynamicFormFieldProps) {
  const {
    registerField,
    unregisterField,
    values,
    errors,
    updateFieldValue,
    markFieldTouched,
  } = useDynamicFormContext();

  useEffect(() => {
    registerField(name, schema, initialValue);
    return () => unregisterField(name);
  }, [initialValue, name, registerField, schema, unregisterField]);

  const value = values[name];
  const error = errors[name];

  const handleChange = (nextValue: unknown) => {
    updateFieldValue(name, nextValue);
  };

  const handleBlur = () => {
    markFieldTouched(name);
  };

  if (typeof children === 'function') {
    return <>{children({ value, error, onChange: handleChange, onBlur: handleBlur })}</>;
  }

  if (children) {
    return <>{children}</>;
  }

  return (
    <DynamicInput
      fieldName={name}
      fieldSchema={schema}
      value={value}
      error={error}
      onChange={handleChange}
      onBlur={handleBlur}
    />
  );
}

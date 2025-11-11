'use client';

import React, { useMemo } from 'react';
import {
  BooleanField,
  DateField,
  EmailField,
  JsonField,
  MultiselectField,
  NumberField,
  RadioField,
  SelectField,
  StringField,
  TimeField,
  UrlField,
  DynamicFieldProps,
} from './fields';
import { DynamicFieldSchema } from './types/field-schema';

export type DynamicInputRenderer = React.ComponentType<DynamicFieldProps>;

export interface DynamicInputProps {
  fieldName: string;
  fieldSchema: DynamicFieldSchema;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
  onBlur?: () => void;
  customRenderers?: Record<string, DynamicInputRenderer>;
}

export function DynamicInput({
  fieldName,
  fieldSchema,
  value,
  error,
  onChange,
  onBlur,
  customRenderers,
}: DynamicInputProps) {
  const rendererMap = useMemo<Record<string, DynamicInputRenderer>>(
    () => ({
      string: StringField,
      number: NumberField,
      boolean: BooleanField,
      email: EmailField,
      url: UrlField,
      select: SelectField,
      radio: RadioField,
      multiselect: MultiselectField,
      date: DateField,
      time: TimeField,
      json: JsonField,
    }),
    []
  );

  const mergedRenderers = customRenderers
    ? { ...rendererMap, ...customRenderers }
    : rendererMap;

  const widgetRenderer = fieldSchema.ui?.widget ? mergedRenderers[fieldSchema.ui.widget] : undefined;
  const Renderer = widgetRenderer || mergedRenderers[fieldSchema.type];

  if (!Renderer) {
    return (
      <div className="text-sm text-muted-foreground italic">
        Unsupported field type: {fieldSchema.type}
      </div>
    );
  }

  if (fieldSchema.ui?.hidden) {
    return null;
  }

  return (
    <Renderer
      fieldName={fieldName}
      fieldSchema={fieldSchema}
      value={value}
      error={error}
      onChange={onChange}
      onBlur={onBlur ?? (() => {})}
    />
  );
}

'use client';

import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { DynamicFieldSchema, DynamicFormSchema } from '../types/field-schema';
import { validateForm, validateField, hasErrors } from '../utils/field-validator';
import { useDynamicEnvironment } from '../../dynamic-dashboards/renderer/environment-context';

export type DynamicFormActionType = 'submit' | 'reset';

export interface SubmitActionMeta {
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  dataFormat: 'json' | 'form-data';
  headers?: Record<string, string>;
  status?: number;
  response?: unknown;
  error?: unknown;
}

export interface DynamicFormAction {
  name: string;
  type: DynamicFormActionType;
  meta?: SubmitActionMeta;
}

export interface DynamicFormContextValue {
  values: Record<string, unknown>;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  registerField: (fieldName: string, schema: DynamicFieldSchema, initialValue?: unknown) => void;
  unregisterField: (fieldName: string) => void;
  updateFieldValue: (fieldName: string, value: unknown) => void;
  markFieldTouched: (fieldName: string) => void;
  getFieldSchema: (fieldName: string) => DynamicFieldSchema | undefined;
  handleAction: (actionName: string) => void;
}

export interface DynamicFormProviderProps {
  schema: DynamicFormSchema;
  initialValues?: Record<string, unknown>;
  actions?: DynamicFormAction[];
  children: React.ReactNode;
  onSubmit?: (payload: { action: DynamicFormAction; values: Record<string, unknown> }) => void;
  onReset?: (payload: { action: DynamicFormAction; values: Record<string, unknown> }) => void;
  onAction?: (payload: { action: DynamicFormAction; values: Record<string, unknown>; errors: Record<string, string> }) => void;
}

const DynamicFormContext = createContext<DynamicFormContextValue | undefined>(undefined);

export function DynamicFormProvider({
  schema,
  initialValues = {},
  actions = [],
  children,
  onSubmit,
  onReset,
  onAction,
}: DynamicFormProviderProps) {
  const { fetchClient: environmentFetchClient } = useDynamicEnvironment();
  const [values, setValues] = useState<Record<string, unknown>>({ ...initialValues });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const fieldSchemasRef = useRef<Record<string, DynamicFieldSchema>>({ ...schema.fields });

  React.useEffect(() => {
    fieldSchemasRef.current = { ...schema.fields };
    setValues((prev) => {
      const next = { ...prev };
      Object.entries(schema.fields).forEach(([fieldName, fieldSchema]) => {
        if (next[fieldName] !== undefined) {
          return;
        }
        if (initialValues[fieldName] !== undefined) {
          next[fieldName] = initialValues[fieldName];
          return;
        }
        if (fieldSchema.default !== undefined) {
          next[fieldName] = fieldSchema.default;
        }
      });
      return next;
    });
  }, [initialValues, schema.fields]);

  const registerField = useCallback((fieldName: string, fieldSchema: DynamicFieldSchema, initialValue?: unknown) => {
    fieldSchemasRef.current[fieldName] = fieldSchema;
    setValues((prev) => {
      if (prev[fieldName] !== undefined) {
        return prev;
      }
      if (initialValues[fieldName] !== undefined) {
        return { ...prev, [fieldName]: initialValues[fieldName] };
      }
      if (initialValue !== undefined) {
        return { ...prev, [fieldName]: initialValue };
      }
      if (fieldSchema.default !== undefined) {
        return { ...prev, [fieldName]: fieldSchema.default };
      }
      return prev;
    });
  }, [initialValues]);

  const unregisterField = useCallback((fieldName: string) => {
    setValues((prev) => {
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
    setErrors((prev) => {
      if (!(fieldName in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
    setTouched((prev) => {
      if (!(fieldName in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
    delete fieldSchemasRef.current[fieldName];
  }, []);

  const updateFieldValue = useCallback((fieldName: string, value: unknown) => {
    const schemaForField = fieldSchemasRef.current[fieldName];
    setValues((prev) => {
      const next = { ...prev, [fieldName]: value };
      if (schemaForField && touched[fieldName]) {
        const fieldError = validateField(fieldName, value, schemaForField, next);
        setErrors((prevErrors) => {
          const nextErrors = { ...prevErrors };
          if (fieldError) {
            nextErrors[fieldName] = fieldError;
          } else {
            delete nextErrors[fieldName];
          }
          return nextErrors;
        });
      }
      return next;
    });
  }, [touched]);

  const markFieldTouched = useCallback((fieldName: string) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    const schemaForField = fieldSchemasRef.current[fieldName];
    if (schemaForField) {
      const value = values[fieldName];
      const fieldError = validateField(fieldName, value, schemaForField, values);
      setErrors((prev) => {
        const next = { ...prev };
        if (fieldError) {
          next[fieldName] = fieldError;
        } else {
          delete next[fieldName];
        }
        return next;
      });
    }
  }, [values]);

  const getFieldSchema = useCallback((fieldName: string) => fieldSchemasRef.current[fieldName], []);

  const handleAction = useCallback(async (actionName: string) => {
    const action = actions.find((item) => item.name === actionName);
    if (!action) {
      console.warn(`DynamicForm: action "${actionName}" not found.`);
      return;
    }

    if (action.type === 'reset') {
      setValues({ ...initialValues });
      setErrors({});
      setTouched({});
      onReset?.({ action, values: { ...initialValues } });
      onAction?.({ action, values: { ...initialValues }, errors: {} });
      return;
    }

    const validationErrors = validateForm(values, {
      fields: fieldSchemasRef.current,
    });
    setErrors(validationErrors);
    setTouched((prev) => {
      const updated = { ...prev };
      Object.keys(fieldSchemasRef.current).forEach((field) => {
        updated[field] = true;
      });
      return updated;
    });

    const formHasErrors = hasErrors(validationErrors);
    onAction?.({ action, values, errors: validationErrors });

    if (formHasErrors) {
      return;
    }

    if (action.type === 'submit') {
      const meta = action.meta;
      if (!meta) {
        console.error('DynamicForm: submit action missing meta configuration (url, method, dataFormat).');
        return;
      }

      const { url, method, dataFormat, headers = {} } = meta;
      if (!url || !method || !dataFormat) {
        console.error('DynamicForm: submit action requires url, method, and dataFormat in meta.');
        return;
      }

      let body: BodyInit | undefined;
      const requestHeaders: Record<string, string> = { ...headers };

      if (dataFormat === 'json') {
        body = JSON.stringify(values);
        requestHeaders['Content-Type'] = requestHeaders['Content-Type'] ?? 'application/json';
      } else if (dataFormat === 'form-data') {
        const formData = new FormData();
        Object.entries(values).forEach(([key, value]) => {
          if (value === undefined || value === null) {
            return;
          }
          if (value instanceof File) {
            formData.append(key, value);
            return;
          }
          if (Array.isArray(value)) {
            value.forEach((item) => formData.append(`${key}[]`, item as any));
            return;
          }
          if (typeof value === 'object') {
            formData.append(key, JSON.stringify(value));
            return;
          }
          formData.append(key, String(value));
        });
        body = formData;
      } else {
        console.error(`DynamicForm: unsupported data format "${dataFormat}"`);
        return;
      }

      const finalHeaders = dataFormat === 'form-data' ? headers : requestHeaders;
      const environmentOptions: Record<string, unknown> = {
        method,
        body,
        throwOnError: false,
      };

      if (finalHeaders) {
        environmentOptions.headers = finalHeaders;
      }

      try {
        const response = environmentFetchClient
          ? await environmentFetchClient(url, environmentOptions)
          : await fetch(url, {
              method,
              body,
              ...(finalHeaders ? { headers: finalHeaders } : {}),
            });

        const contentType = response.headers.get('content-type') || '';
        let responseData: unknown = null;
        if (contentType.includes('application/json')) {
          responseData = await response.json();
        } else {
          responseData = await response.text();
        }

        const enhancedMeta: SubmitActionMeta = {
          ...meta,
          response: responseData,
          status: response.status,
        };

        onSubmit?.({ action: { ...action, meta: enhancedMeta }, values });
      } catch (error) {
        console.error('DynamicForm submit failed:', error);
        const erroredMeta: SubmitActionMeta = {
          ...meta,
          error,
        };

        onAction?.({ action: { ...action, meta: erroredMeta }, values, errors: {} });
      }
    }
  }, [actions, initialValues, onAction, onReset, onSubmit, values]);

  const value = useMemo<DynamicFormContextValue>(() => ({
    values,
    errors,
    touched,
    registerField,
    unregisterField,
    updateFieldValue,
    markFieldTouched,
    getFieldSchema,
    handleAction,
  }), [values, errors, touched, registerField, unregisterField, updateFieldValue, markFieldTouched, getFieldSchema, handleAction]);

  return (
    <DynamicFormContext.Provider value={value}>
      {children}
    </DynamicFormContext.Provider>
  );
}

export function useDynamicFormContext(): DynamicFormContextValue {
  const context = useContext(DynamicFormContext);
  if (!context) {
    throw new Error('useDynamicFormContext must be used within a DynamicFormProvider');
  }
  return context;
}

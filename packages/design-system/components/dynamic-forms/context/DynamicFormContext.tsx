'use client';

import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { DynamicFieldSchema, DynamicFormSchema } from '../types/field-schema';
import { validateForm, validateField, hasErrors } from '../utils/field-validator';

export type DynamicFormActionType = 'submit' | 'reset';

export interface DynamicFormAction {
  name: string;
  type: DynamicFormActionType;
  meta?: Record<string, unknown>;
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

  const handleAction = useCallback((actionName: string) => {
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
      onSubmit?.({ action, values });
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

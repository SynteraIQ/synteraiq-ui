'use client';

import React, { useMemo } from 'react';
import {
  DynamicForm as DynamicFormPrimitive,
  DynamicFormAction,
  DynamicFormButton as DynamicFormButtonPrimitive,
  DynamicFormField as DynamicFormFieldPrimitive,
  DynamicFormFieldProps as DynamicFormFieldPrimitiveProps,
  DynamicFormActionType,
  DynamicFormSchema,
} from '@synteraiq/design-system';
import { toast } from 'sonner';

export interface DynamicFormComponentProps {
  schema: DynamicFormSchema;
  initialValues?: Record<string, unknown>;
  actions?: DynamicFormAction[];
  className?: string;
  successMessage?: string;
  resetMessage?: string;
  children?: React.ReactNode;
  actionMetaToast?: boolean;
}

export const DynamicForm: React.FC<DynamicFormComponentProps> = ({
  schema,
  initialValues,
  actions = [],
  className,
  successMessage,
  resetMessage,
  children,
  actionMetaToast = true,
}) => {
  const resolvedActions = useMemo<DynamicFormAction[]>(() => {
    if (actions.length > 0) {
      return actions;
    }
    return [
      { name: 'submit', type: 'submit' },
      { name: 'reset', type: 'reset' },
    ];
  }, [actions]);

  const handleSubmit = ({ action, values }: { action: DynamicFormAction; values: Record<string, unknown> }) => {
    const message = action.meta?.successMessage || successMessage;
    if (message) {
      toast.success(message);
    } else if (actionMetaToast) {
      toast.success(`Action "${action.name}" submitted`, { description: JSON.stringify(values, null, 2) });
    }
    console.log('DynamicForm submit', { action, values });
  };

  const handleReset = ({ action }: { action: DynamicFormAction; values: Record<string, unknown> }) => {
    const message = action.meta?.resetMessage || resetMessage;
    if (message) {
      toast.info(message);
    } else if (actionMetaToast) {
      toast.info(`Form reset via "${action.name}"`);
    }
  };

  const handleAction = ({ action, values, errors }: { action: DynamicFormAction; values: Record<string, unknown>; errors: Record<string, string> }) => {
    if (action.type === 'submit' && Object.keys(errors).length > 0) {
      toast.error(action.meta?.errorMessage || 'Please fix the highlighted errors before submitting.');
    }
    console.log('DynamicForm action', { action, values, errors });
  };

  return (
    <DynamicFormPrimitive
      schema={schema}
      initialValues={initialValues}
      actions={resolvedActions}
      onSubmit={handleSubmit}
      onReset={handleReset}
      onAction={handleAction}
      className={className}
    >
      <div className="space-y-4">
        {children}
      </div>
    </DynamicFormPrimitive>
  );
};

export interface DynamicFormFieldComponentProps extends Omit<DynamicFormFieldPrimitiveProps, 'schema'> {
  field: DynamicFormFieldPrimitiveProps['schema'];
  className?: string;
  children?: React.ReactNode;
}

export const DynamicFormField: React.FC<DynamicFormFieldComponentProps> = ({ field, className, children, ...props }) => {
  return (
    <div className={className}>
      <DynamicFormFieldPrimitive schema={field} {...props} />
      {children}
    </div>
  );
};

export interface DynamicFormButtonComponentProps extends React.ComponentProps<typeof DynamicFormButtonPrimitive> {
  actionName: string;
  label?: string;
  description?: string;
}

export const DynamicFormButton: React.FC<DynamicFormButtonComponentProps> = ({ actionName, label, description, ...buttonProps }) => {
  return (
    <div className="flex flex-col gap-1">
      <DynamicFormButtonPrimitive actionName={actionName} {...buttonProps}>
        {label || buttonProps.children}
      </DynamicFormButtonPrimitive>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
    </div>
  );
};

export default DynamicForm;

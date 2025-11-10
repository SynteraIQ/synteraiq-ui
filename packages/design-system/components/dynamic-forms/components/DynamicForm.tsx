'use client';

import React from 'react';
import { DynamicFormProvider, DynamicFormProviderProps } from '../context/DynamicFormContext';

export type { DynamicFormAction, DynamicFormActionType } from '../context/DynamicFormContext';

export interface DynamicFormProps extends DynamicFormProviderProps {
  className?: string;
  as?: React.ElementType;
}

export function DynamicForm({
  className,
  as: Component = 'form',
  children,
  ...providerProps
}: DynamicFormProps) {
  return (
    <DynamicFormProvider {...providerProps}>
      <Component className={className}>
        {children}
      </Component>
    </DynamicFormProvider>
  );
}

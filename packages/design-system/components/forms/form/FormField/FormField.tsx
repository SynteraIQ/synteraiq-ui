/**
 * FormField Component
 *
 * Linear-style minimal form field wrapper with label, input/content, and error display
 * Provides consistent spacing, typography, and error handling across all forms
 */

import React from 'react';
import { Label } from '../../../shared/ui';
import { cn } from '../../../../utils';

export interface FormFieldProps {
  /** Unique ID for the field (links label to input) */
  id: string;
  /** Field label text */
  label: string;
  /** Mark field as optional (shows "(optional)" suffix) */
  optional?: boolean;
  /** Error message to display */
  error?: string;
  /** Help text to display below input */
  helpText?: string;
  /** Custom class name for the wrapper */
  className?: string;
  /** Custom class name for the label */
  labelClassName?: string;
  /** The form input/select/textarea element */
  children: React.ReactNode;
}

/**
 * FormField - Consistent Linear-style form field wrapper
 *
 * Usage:
 * ```tsx
 * <FormField
 *   id="name"
 *   label="Project Name"
 *   error={errors.name}
 *   helpText="Enter a descriptive name"
 * >
 *   <Input
 *     id="name"
 *     value={name}
 *     onChange={(e) => setName(e.target.value)}
 *     className="h-8 text-sm"
 *   />
 * </FormField>
 * ```
 */
export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  optional = false,
  error,
  helpText,
  className,
  labelClassName,
  children,
}) => {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label
        htmlFor={id}
        className={cn('text-xs font-medium text-muted-foreground', labelClassName)}
      >
        {label}
        {optional && (
          <span className="text-muted-foreground/50 ml-1">(optional)</span>
        )}
      </Label>
      {children}
      {error && (
        <p className="text-[11px] text-destructive">{error}</p>
      )}
      {helpText && !error && (
        <p className="text-[11px] text-muted-foreground">{helpText}</p>
      )}
    </div>
  );
};

FormField.displayName = 'FormField';

/**
 * FormField Component
 *
 * Linear-style minimal form field wrapper with label, input/content, and error display
 * Provides consistent spacing, typography, and error handling across all forms
 */

import React from 'react';
import { Label, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../../shared/ui';
import { cn } from '../../../../utils';
import { HelpCircle } from 'lucide-react';

export interface FormFieldProps {
  /** Unique ID for the field (links label to input) */
  id: string;
  /** Field label text */
  label: string;
  /** Mark field as required (shows red asterisk) */
  required?: boolean;
  /** Mark field as optional (shows "(optional)" suffix) */
  optional?: boolean;
  /** Error message to display */
  error?: string;
  /** Help text to display below input */
  helpText?: string;
  /** Tooltip text for help icon next to label */
  tooltip?: string;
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
 * // Required field with tooltip
 * <FormField
 *   id="name"
 *   label="Project Name"
 *   required
 *   tooltip="Enter a unique, descriptive name for this project"
 *   error={errors.name?.message}
 *   helpText="Enter a descriptive name"
 * >
 *   <Input
 *     id="name"
 *     value={name}
 *     onChange={(e) => setName(e.target.value)}
 *     className="h-8 text-sm"
 *   />
 * </FormField>
 *
 * // Optional field
 * <FormField
 *   id="notes"
 *   label="Notes"
 *   optional
 * >
 *   <Textarea id="notes" />
 * </FormField>
 * ```
 */
export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  required = false,
  optional = false,
  error,
  helpText,
  tooltip,
  className,
  labelClassName,
  children,
}) => {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center gap-1">
        <Label
          htmlFor={id}
          className={cn('text-xs font-medium text-muted-foreground', labelClassName)}
        >
          {label}
          {required && (
            <span className="text-destructive ml-0.5">*</span>
          )}
          {optional && (
            <span className="text-muted-foreground/50 ml-1">(optional)</span>
          )}
        </Label>
        {tooltip && (
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center justify-center h-4 w-4 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
                  aria-label={`Help: ${label}`}
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs">
                <p className="text-xs">{tooltip}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
      {children}
      {error && (
        <p className="text-[11px] text-destructive flex items-center gap-1">
          <span className="inline-block h-1 w-1 rounded-full bg-destructive flex-shrink-0" />
          {error}
        </p>
      )}
      {helpText && !error && (
        <p className="text-[11px] text-muted-foreground">{helpText}</p>
      )}
    </div>
  );
};

FormField.displayName = 'FormField';

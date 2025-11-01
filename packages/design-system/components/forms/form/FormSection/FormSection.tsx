/**
 * FormSection Component
 *
 * Linear-style minimal section grouping for forms
 * Provides consistent spacing and optional section headers
 */

import React from 'react';
import { cn } from '../../../../utils';

export interface FormSectionProps {
  /** Section title */
  title?: string;
  /** Section description/subtitle */
  description?: string;
  /** Custom class name for the wrapper */
  className?: string;
  /** Custom class name for the title */
  titleClassName?: string;
  /** The form fields within this section */
  children: React.ReactNode;
}

/**
 * FormSection - Consistent section grouping for forms
 *
 * Usage:
 * ```tsx
 * <FormSection title="Basic Info">
 *   <FormField id="name" label="Name">
 *     <Input />
 *   </FormField>
 *   <FormField id="email" label="Email">
 *     <Input />
 *   </FormField>
 * </FormSection>
 * ```
 */
export const FormSection: React.FC<FormSectionProps> = ({
  title,
  description,
  className,
  titleClassName,
  children,
}) => {
  return (
    <div className={cn('space-y-4', className)}>
      {title && (
        <div className="space-y-1">
          <h4 className={cn('text-xs font-semibold text-foreground', titleClassName)}>
            {title}
          </h4>
          {description && (
            <p className="text-[11px] text-muted-foreground">{description}</p>
          )}
        </div>
      )}
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
};

FormSection.displayName = 'FormSection';

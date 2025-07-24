import { cn } from '@/lib/utils';
import { Select as ExternalSelect, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../ui/select';
import * as React from 'react';

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, ...props }, ref) => {
    return (
      <ExternalSelect
        className={cn('text-muted', className)}
        ref={ref}
        {...props}
      />
    );
  },
);


export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem }

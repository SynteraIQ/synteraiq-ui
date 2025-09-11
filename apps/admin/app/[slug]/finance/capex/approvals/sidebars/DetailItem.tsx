import { ReactNode } from 'react';
import { cn } from '@synteraiq/design-system';
import { LucideIcon } from 'lucide-react';

interface DetailItemProps {
  label: string;
  value: ReactNode;
  icon?: LucideIcon;
  className?: string;
  valueClassName?: string;
  compact?: boolean;
}

export function DetailItem({ 
  label, 
  value, 
  icon: Icon, 
  className,
  valueClassName,
  compact = false 
}: DetailItemProps) {
  if (compact) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        {Icon && <Icon className="h-3.5 w-3.5 text-muted-foreground" />}
        <span className="text-xs text-muted-foreground">{label}:</span>
        <span className={cn("text-xs font-medium", valueClassName)}>{value || '-'}</span>
      </div>
    );
  }

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-3.5 w-3.5 text-muted-foreground" />}
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {label}
        </label>
      </div>
      <div className={cn("text-sm text-foreground", valueClassName)}>
        {value || '-'}
      </div>
    </div>
  );
}

interface DetailSectionProps {
  title: string;
  children: ReactNode;
  icon?: LucideIcon;
  className?: string;
}

export function DetailSection({ 
  title, 
  children, 
  icon: Icon,
  className 
}: DetailSectionProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center gap-2 pb-2 border-b">
        {Icon && <Icon className="h-4 w-4 text-primary" />}
        <h4 className="text-sm font-semibold text-foreground">
          {title}
        </h4>
      </div>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
}
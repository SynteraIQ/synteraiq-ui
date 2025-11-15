import { ReactNode, memo } from 'react';

import { Card, ScrollArea, Skeleton, cn } from '@synteraiq/design-system';
import { AlertTriangle } from 'lucide-react';

import type { DynamicComponentStatus } from '../../types/schema.types';

export interface DynamicTableCardProps {
  title?: ReactNode;
  description?: ReactNode;
  headerRight?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  contentClassName?: string;
  emptyMessage?: ReactNode;
  isEmpty?: boolean;
  status?: DynamicComponentStatus;
}

export const DynamicTableCard = memo(function DynamicTableCard({
  title,
  description,
  headerRight,
  children,
  footer,
  className,
  contentClassName,
  emptyMessage,
  isEmpty,
  status,
}: DynamicTableCardProps) {
  const resolvedEmpty = status?.state === 'empty' || isEmpty;

  const renderContent = () => {
    if (status?.state === 'loading') {
      return <Skeleton className="h-32 w-full rounded-md" />;
    }

    if (status?.state === 'error') {
      return (
        <div className="flex flex-col items-center justify-center gap-2 py-8 text-sm text-destructive">
          <AlertTriangle className="h-5 w-5" />
          <p>{status.message ?? 'Something went wrong while loading this component.'}</p>
        </div>
      );
    }

    if (resolvedEmpty) {
      return (
        <div className="py-8 text-center text-sm text-muted-foreground">
          {status?.message ?? emptyMessage ?? 'No records found for this view.'}
        </div>
      );
    }

    return children;
  };

  return (
    <Card className={cn('p-4 space-y-4', className)}>
      {(title || description || headerRight) && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            {typeof title === 'string' ? <h3 className="text-sm font-semibold text-foreground">{title}</h3> : title}
            {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
          </div>
          {headerRight}
        </div>
      )}

      <ScrollArea className={cn('-mx-4', contentClassName)}>
        <div className="min-w-full px-4">{renderContent()}</div>
      </ScrollArea>

      {footer}
    </Card>
  );
});


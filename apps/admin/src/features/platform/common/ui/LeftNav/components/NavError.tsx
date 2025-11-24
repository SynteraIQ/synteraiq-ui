'use client';

import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@synteraiq/design-system';

interface NavErrorProps {
  message?: string;
  onRetry?: () => void;
}

/**
 * Error state for navigation
 * Shows when playbooks/workspaces fail to load
 */
export function NavError({ message = 'Failed to load navigation', onRetry }: NavErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 p-4 text-center">
      <div className="p-3 bg-destructive/10 rounded-full">
        <AlertCircle className="h-6 w-6 text-destructive" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">Navigation Error</p>
        <p className="text-xs text-muted-foreground">{message}</p>
      </div>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="text-xs"
        >
          <RefreshCw className="h-3 w-3 mr-1" />
          Retry
        </Button>
      )}
    </div>
  );
}


/**
 * Feature Flag Audit Log Component
 * 
 * Displays change history for feature flags
 */

'use client';

import { formatDistanceToNow } from 'date-fns';
import { Activity, Check, X, Plus, Trash2 } from 'lucide-react';
import { 
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ScrollArea,
} from '@synteraiq/design-system';
import type { FeatureFlagAuditLog } from '../model/feature-flags-types';

interface FeatureFlagAuditLogProps {
  logs: FeatureFlagAuditLog[];
  isLoading?: boolean;
}

export function FeatureFlagAuditLogComponent({ logs, isLoading }: FeatureFlagAuditLogProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Change History
          </CardTitle>
          <CardDescription>Loading audit log...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  // Ensure logs is an array
  const logsArray = Array.isArray(logs) ? logs : [];

  if (logsArray.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Change History
          </CardTitle>
          <CardDescription>No changes recorded yet</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'created':
        return <Plus className="h-4 w-4" />;
      case 'deleted':
        return <Trash2 className="h-4 w-4" />;
      case 'enabled':
        return <Check className="h-4 w-4" />;
      case 'disabled':
        return <X className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'created':
      case 'enabled':
        return 'text-green-600 bg-green-50';
      case 'deleted':
      case 'disabled':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-blue-600 bg-blue-50';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Change History
        </CardTitle>
        <CardDescription>
          Showing last {logsArray.length} changes
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {logsArray.map((log) => (
              <div
                key={log.id}
                className="flex gap-4 pb-4 border-b last:border-0 last:pb-0"
              >
                <div className={`mt-1 p-2 rounded-full ${getActionColor(log.action)}`}>
                  {getActionIcon(log.action)}
                </div>
                
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">
                      {log.flag_name.replace(/_/g, ' ')}
                    </span>
                    <Badge variant="outline" className="text-xs capitalize">
                      {log.action}
                    </Badge>
                  </div>
                  
                  {(log.old_value !== undefined || log.new_value !== undefined) && (
                    <div className="text-sm text-gray-600">
                      {log.old_value !== undefined && (
                        <span>
                          {log.old_value ? 'Enabled' : 'Disabled'}
                        </span>
                      )}
                      {log.old_value !== undefined && log.new_value !== undefined && (
                        <span className="mx-2">→</span>
                      )}
                      {log.new_value !== undefined && (
                        <span className="font-medium">
                          {log.new_value ? 'Enabled' : 'Disabled'}
                        </span>
                      )}
                    </div>
                  )}
                  
                  {log.change_reason && (
                    <p className="text-sm text-gray-600 italic">
                      "{log.change_reason}"
                    </p>
                  )}
                  
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>
                      {formatDistanceToNow(new Date(log.changed_at), { addSuffix: true })}
                    </span>
                    {log.changed_by && (
                      <span>by {log.changed_by.substring(0, 8)}...</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}


'use client';

/**
 * AuditEventsTimeline Component
 *
 * Displays audit events in a timeline format.
 * Shows event type, entity, actor, and timestamp.
 */

import React, { useMemo } from 'react';
import { Clock, User, FileText, AlertCircle } from 'lucide-react';
import { Badge, Card, ScrollArea } from '@synteraiq/design-system';
import { DynamicTableCard } from '../common/DynamicTableCard';
import type { AuditEventsTimelineProps, AuditEventRecord } from './AuditEventsTimeline.types';

type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive' | 'success';

const eventTypeVariantMap: Record<string, BadgeVariant> = {
  created: 'success',
  updated: 'secondary',
  deleted: 'destructive',
  logged_in: 'default',
  logged_out: 'outline',
};

const getEventIcon = (eventType: string) => {
  if (eventType.includes('created')) return 'success';
  if (eventType.includes('deleted')) return 'destructive';
  if (eventType.includes('updated')) return 'secondary';
  return 'default';
};

export const AuditEventsTimeline: React.FC<AuditEventsTimelineProps> = ({
  data,
  className,
  status,
}) => {
  const events = data ?? [];

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getEventAction = (eventType: string): string => {
    if (eventType.includes('.')) {
      return eventType.split('.').pop() || eventType;
    }
    return eventType;
  };

  return (
    <DynamicTableCard
      title="Audit events timeline"
      description="Recent activity and changes"
      className={className}
      isEmpty={events.length === 0}
      emptyMessage="No audit events found for the specified criteria"
      status={status}
    >
      <div className="space-y-4 px-4">
        {events.map((event, index) => {
          const action = getEventAction(event.event_type);
          const variant = eventTypeVariantMap[action.toLowerCase()] || 'secondary';

          return (
            <div key={event.id} className="relative flex gap-3">
              {/* Timeline line */}
              {index !== events.length - 1 && (
                <div className="absolute left-4 top-8 h-full w-px bg-border" />
              )}

              {/* Event icon */}
              <div className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                variant === 'success' ? 'border-green-500 bg-green-50' :
                variant === 'destructive' ? 'border-red-500 bg-red-50' :
                variant === 'secondary' ? 'border-blue-500 bg-blue-50' :
                'border-gray-500 bg-gray-50'
              }`}>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </div>

              {/* Event content */}
              <div className="flex-1 space-y-1 pb-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={variant} className="text-xs capitalize">
                      {action}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {event.entity_type}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {formatTimestamp(event.timestamp)}
                  </div>
                </div>

                <div className="text-sm">
                  <span className="font-medium">{event.event_type}</span>
                </div>

                {event.actor_id && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <User className="h-3 w-3" />
                    By: {event.actor_id}
                  </div>
                )}

                {event.payload && Object.keys(event.payload).length > 0 && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">
                      View details
                    </summary>
                    <div className="mt-2 rounded-md bg-muted p-2 text-xs font-mono">
                      <pre className="overflow-x-auto">
                        {JSON.stringify(event.payload, null, 2)}
                      </pre>
                    </div>
                  </details>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </DynamicTableCard>
  );
};


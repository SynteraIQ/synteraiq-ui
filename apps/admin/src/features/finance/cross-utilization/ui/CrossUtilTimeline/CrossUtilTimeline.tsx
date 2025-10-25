/**
 * CrossUtilTimeline Component
 * 
 * Timeline visualization for cross-utilization request lifecycle
 */

'use client';

import { CheckCircle, Clock, Circle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { CrossUtilizationRequest, CrossUtilizationAllocation } from '../../model/types';

interface CrossUtilTimelineProps {
  request: CrossUtilizationRequest;
  allocations: CrossUtilizationAllocation[];
}

interface TimelineEvent {
  title: string;
  description?: string;
  timestamp?: string;
  status: 'completed' | 'pending' | 'skipped';
  actor?: string;
}

export const CrossUtilTimeline = ({ request, allocations }: CrossUtilTimelineProps) => {
  const events: TimelineEvent[] = [
    {
      title: 'Request Created',
      description: `By ${request.initiator?.name || 'Unknown'}`,
      timestamp: request.created_at,
      status: 'completed',
      actor: request.initiator?.name,
    },
    {
      title: 'Budgets Allocated',
      description: allocations.length > 0
        ? `${allocations.length} source(s) allocated`
        : undefined,
      timestamp: allocations.length > 0 ? allocations[0]?.created_at : undefined,
      status: allocations.length > 0 ? 'completed' : 'pending',
      actor: allocations[0]?.allocator?.name,
    },
    {
      title: 'Approval',
      description: request.status === 'transferred' ? 'Approved' : undefined,
      timestamp: request.status === 'transferred' ? request.updated_at : undefined,
      status:
        request.status === 'transferred'
          ? 'completed'
          : request.status === 'rejected'
          ? 'skipped'
          : 'pending',
    },
    {
      title: 'Budget Transferred',
      description: request.status === 'transferred' ? 'Transfer complete' : undefined,
      timestamp: request.status === 'transferred' ? request.updated_at : undefined,
      status: request.status === 'transferred' ? 'completed' : 'pending',
    },
  ];

  return (
    <div className="space-y-4">
      {events.map((event, index) => {
        const isLast = index === events.length - 1;
        const Icon =
          event.status === 'completed'
            ? CheckCircle
            : event.status === 'pending'
            ? Clock
            : Circle;

        const iconColor =
          event.status === 'completed'
            ? 'text-green-600'
            : event.status === 'pending'
            ? 'text-orange-600'
            : 'text-gray-400';

        const lineColor =
          event.status === 'completed'
            ? 'bg-green-300'
            : 'bg-gray-300';

        return (
          <div key={index} className="flex gap-3">
            {/* Timeline Icon */}
            <div className="flex flex-col items-center">
              <div className={`p-1 rounded-full bg-background ${iconColor}`}>
                <Icon className="h-4 w-4" />
              </div>
              {!isLast && (
                <div className={`w-0.5 h-full min-h-[32px] ${lineColor}`} />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pb-6">
              <div className="font-medium text-sm">{event.title}</div>
              {event.description && (
                <div className="text-sm text-muted-foreground mt-0.5">
                  {event.description}
                </div>
              )}
              {event.timestamp && (
                <div className="text-xs text-muted-foreground mt-1">
                  {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                  {event.actor && ` by ${event.actor}`}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};


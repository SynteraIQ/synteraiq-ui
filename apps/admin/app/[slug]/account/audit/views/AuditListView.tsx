'use client';

import { useMemo, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Activity, Clock, User, Database, FileText, Info } from 'lucide-react';

import {
  Button, Badge, DataTable,
  IQPanelView, type Column, type IQPanelSidebarTab, PageHeader,
  linearTokens
} from '@synteraiq/design-system';
import { useAuth } from '@/src/providers/AuthContext';
import { useFetchAuditActivity } from '@/src/features/audit/api/use-fetch-audit-activity';
import { useFetchAuditStats } from '@/src/features/audit/api/use-fetch-audit-stats';

interface AuditEvent {
  id: string;
  event_type: string;
  entity_type: string;
  entity_id: string;
  account_id: string;
  actor_id: string | null;
  payload: Record<string, any>;
  metadata: Record<string, any>;
  timestamp: string;
  stream_id: string;
}

interface AuditListViewProps {
  userName: string;
  userRole: 'operator' | 'sme' | 'admin';
  accountSlug: string;
}

export function AuditListView({ userName, userRole, accountSlug }: AuditListViewProps) {
  const { user: currentUser } = useAuth();
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);
  const [statsPeriod, setStatsPeriod] = useState<number>(7);

  // Fetch audit activity (last 30 days by default)
  const { data: activityResponse, isLoading } = useFetchAuditActivity({
    limit: 100,
    offset: 0
  });
  const events = activityResponse?.events || [];

  // Fetch audit stats
  const { data: statsData } = useFetchAuditStats(statsPeriod);

  // Get event type badge variant (Linear-style: mostly secondary, only destructive for critical events)
  const getEventTypeBadge = (eventType: string) => {
    // Only use colors for truly critical events
    if (eventType.includes('deleted')) return { variant: 'destructive' as const, text: 'Deleted' };
    if (eventType.includes('rejected')) return { variant: 'destructive' as const, text: 'Rejected' };
    // Everything else is secondary (neutral)
    return { variant: 'secondary' as const, text: formatEventType(eventType) };
  };
  
  // Format event type for display
  const formatEventType = (eventType: string) => {
    return eventType
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Format entity type for display
  const formatEntityType = (entityType: string) => {
    return entityType
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Table columns (Linear-style)
  const columns: Column<AuditEvent>[] = useMemo(() => [
    {
      key: 'timestamp',
      label: 'Time',
      width: linearTokens.table.widths.secondary,
      render: (event) => (
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-muted-foreground/40" />
          <span className={linearTokens.text.xs.muted}>
            {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
          </span>
        </div>
      )
    },
    {
      key: 'event_type',
      label: 'Event',
      width: linearTokens.table.widths.primary,
      render: (event) => {
        const badge = getEventTypeBadge(event.event_type);
        return (
          <div className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-muted-foreground/40" />
            <div className="min-w-0">
              <p className={linearTokens.text.sm.default}>{formatEntityType(event.entity_type)}</p>
              <Badge variant={badge.variant} className="text-xs mt-0.5">
                {badge.text}
              </Badge>
            </div>
          </div>
        );
      }
    },
    {
      key: 'entity_id',
      label: 'Entity ID',
      width: linearTokens.table.widths.secondary,
      render: (event) => (
        <span className={`${linearTokens.text.xs.muted} font-mono truncate block`}>
          {event.entity_id.substring(0, 8)}...
        </span>
      )
    },
    {
      key: 'actor_id',
      label: 'Actor',
      width: linearTokens.table.widths.small,
      render: (event) => {
        if (!event.actor_id) {
          return <span className={`${linearTokens.text.xs.muted} italic`}>System</span>;
        }
        return (
          <div className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-muted-foreground/40" />
            <span className={`${linearTokens.text.xs.muted} font-mono truncate block`}>
              {event.actor_id.substring(0, 8)}...
            </span>
          </div>
        );
      }
    },
  ], []);

  // Quick actions
  const quickActions = useMemo(() => [
    {
      id: 'explain-event',
      label: 'Explain Event',
      description: 'Understand what this audit event means',
      onClick: () => {}
    },
    {
      id: 'filter-events',
      label: 'Filter Events',
      description: 'Get help filtering audit events',
      onClick: () => {}
    }
  ], []);

  // Sidebar tabs with stats (Linear-style)
  const sidebarTabs: IQPanelSidebarTab[] = useMemo(() => [
    {
      id: 'stats',
      label: 'Statistics',
      component: (
        <div className={linearTokens.sidebar.container}>
          {/* Statistics Section */}
          <div className={linearTokens.sidebar.section.container}>
            <h3 className={linearTokens.sidebar.section.header}>Statistics</h3>
            <div className="space-y-2">
              {/* Total Events */}
              <div className={linearTokens.sidebar.metricCard.base}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className={linearTokens.sidebar.metricCard.label}>Total Events</div>
                    <div className={linearTokens.sidebar.metricCard.value}>
                      {statsData?.total_events || 0}
                    </div>
                  </div>
                  <Activity className="h-4 w-4 text-muted-foreground/40" />
                </div>
              </div>
              
              {/* Active Users */}
              <div className={linearTokens.sidebar.metricCard.base}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className={linearTokens.sidebar.metricCard.label}>Active Users</div>
                    <div className={linearTokens.sidebar.metricCard.value}>
                      {statsData?.active_users_count || 0}
                    </div>
                  </div>
                  <User className="h-4 w-4 text-muted-foreground/40" />
                </div>
              </div>
              
              {/* Period */}
              <div className={linearTokens.sidebar.metricCard.base}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className={linearTokens.sidebar.metricCard.label}>Period</div>
                    <div className={linearTokens.sidebar.metricCard.value}>
                      {statsData?.period_days || 7} days
                    </div>
                  </div>
                  <Clock className="h-4 w-4 text-muted-foreground/40" />
                </div>
              </div>
            </div>
          </div>

          {/* Event Breakdown Section */}
          {statsData?.by_event_type && Object.keys(statsData.by_event_type).length > 0 && (
            <div className={linearTokens.sidebar.section.container}>
              <h3 className={linearTokens.sidebar.section.header}>Event Breakdown</h3>
              <div className="space-y-1.5">
                {Object.entries(statsData.by_event_type).slice(0, 5).map(([eventType, count]) => (
                  <div key={eventType} className="flex items-center justify-between">
                    <span className={linearTokens.text.xs.muted}>{eventType}</span>
                    <Badge variant="secondary" className="text-xs">{count}</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )
    }
  ], [statsData]);

  return (
    <IQPanelView
      quickActions={quickActions}
      inputPlaceholder="Ask about audit events, activity, or compliance..."
    >
      <PageHeader
        title="Audit Trail"
        subtitle="View and track all account activity"
      />

      <div className="px-6 py-4 space-y-3">
        {/* Info Card (Linear-style) */}
        <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-border/40">
          <Info className="h-4 w-4 text-muted-foreground/60 flex-shrink-0 mt-0.5" />
          <p className={linearTokens.text.xs.muted}>
            All account activity is automatically tracked and stored. Events are immutable and cannot be deleted.
          </p>
        </div>

        {/* Audit Events Table */}
        {isLoading ? (
          <div className="p-12 text-center">
            <Activity className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3 animate-pulse" />
            <p className={linearTokens.text.sm.muted}>Loading audit events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="p-16 text-center">
            <Activity className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className={`${linearTokens.text.base.default} mb-2`}>No audit events yet</h3>
            <p className={`${linearTokens.text.sm.muted} max-w-md mx-auto`}>
              Audit events will appear here as users perform actions in your account
            </p>
          </div>
        ) : (
          <DataTable
            data={events}
            columns={columns}
            selectedItem={selectedEvent}
            onSelectItem={(event) => setSelectedEvent(event)}
            currentPage={1}
            totalPages={1}
            pageSize={100}
            totalCount={events.length}
            onPageChange={() => {}}
            onPageSizeChange={() => {}}
            emptyMessage="No audit events found."
            getItemId={(event) => event.id}
          />
        )}
      </div>
    </IQPanelView>
  );
}

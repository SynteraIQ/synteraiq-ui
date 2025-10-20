'use client';

import { useMemo, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Activity, Clock, User, Database, FileText, Info } from 'lucide-react';

import {
  Button, Card, Badge, DataTable, Alert, AlertDescription,
  IQPanelView, type Column, type IQPanelSidebarTab, PageHeader
} from '@synteraiq/design-system';

import { tokens } from '@/src/ui/styles/tokens';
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

  // Get event type badge variant
  const getEventTypeBadge = (eventType: string) => {
    if (eventType.includes('created')) return { variant: 'success' as const, text: 'Created' };
    if (eventType.includes('updated')) return { variant: 'default' as const, text: 'Updated' };
    if (eventType.includes('deleted')) return { variant: 'destructive' as const, text: 'Deleted' };
    if (eventType.includes('approved')) return { variant: 'success' as const, text: 'Approved' };
    if (eventType.includes('rejected')) return { variant: 'destructive' as const, text: 'Rejected' };
    if (eventType.includes('assigned')) return { variant: 'default' as const, text: 'Assigned' };
    return { variant: 'secondary' as const, text: eventType };
  };

  // Format entity type for display
  const formatEntityType = (entityType: string) => {
    return entityType
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Table columns
  const columns: Column<AuditEvent>[] = useMemo(() => [
    {
      key: 'timestamp',
      label: 'Time',
      width: '160px',
      render: (event) => (
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-muted-foreground/50" />
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
          </span>
        </div>
      )
    },
    {
      key: 'event_type',
      label: 'Event',
      width: 'auto',
      render: (event) => {
        const badge = getEventTypeBadge(event.event_type);
        return (
          <div className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-muted-foreground/50" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{formatEntityType(event.entity_type)}</p>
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
      width: '200px',
      render: (event) => (
        <span className="text-xs font-mono text-muted-foreground truncate block">
          {event.entity_id.substring(0, 8)}...
        </span>
      )
    },
    {
      key: 'actor_id',
      label: 'Actor',
      width: '140px',
      render: (event) => {
        if (!event.actor_id) {
          return <span className="text-xs text-muted-foreground italic">System</span>;
        }
        return (
          <div className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-muted-foreground/50" />
            <span className="text-xs font-mono text-muted-foreground truncate block">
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

  // Sidebar tabs with stats
  const sidebarTabs: IQPanelSidebarTab[] = useMemo(() => [
    {
      id: 'stats',
      label: 'Statistics',
      component: (
        <div className="p-4 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Audit Statistics</h3>
            <div className="space-y-3">
              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Total Events</div>
                    <div className="text-lg font-semibold text-foreground mt-0.5">
                      {statsData?.total_events || 0}
                    </div>
                  </div>
                  <Activity className="h-4 w-4 text-primary" />
                </div>
              </Card>
              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Active Users</div>
                    <div className="text-lg font-semibold text-blue-600 mt-0.5">
                      {statsData?.active_users_count || 0}
                    </div>
                  </div>
                  <User className="h-4 w-4 text-blue-600" />
                </div>
              </Card>
              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Period</div>
                    <div className="text-lg font-semibold text-purple-600 mt-0.5">
                      {statsData?.period_days || 7} days
                    </div>
                  </div>
                  <Clock className="h-4 w-4 text-purple-600" />
                </div>
              </Card>
            </div>
          </div>

          {statsData?.by_event_type && Object.keys(statsData.by_event_type).length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">Event Breakdown</h3>
              <div className="space-y-2">
                {Object.entries(statsData.by_event_type).slice(0, 5).map(([eventType, count]) => (
                  <div key={eventType} className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground truncate flex-1">{eventType}</span>
                    <Badge variant="secondary" className="ml-2 text-xs">{count}</Badge>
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

      <div className={`${tokens.layout.pagePadding} py-3 ${tokens.layout.pageGap} ${tokens.layout.container}`}>
        {/* Info Card */}
        <Alert className={`${tokens.alert.info} border`}>
          <Info className="h-4 w-4" />
          <AlertDescription className={tokens.text.helperXs}>
            All account activity is automatically tracked and stored. Events are immutable and cannot be deleted.
          </AlertDescription>
        </Alert>

        {/* Audit Events Table */}
        {isLoading ? (
          <Card className="p-12 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
            <p className={tokens.text.helper}>Loading audit events...</p>
          </Card>
        ) : events.length === 0 ? (
          <Card className="p-16 text-center">
            <Activity className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-40" />
            <h3 className={`${tokens.text.h2} mb-2`}>No audit events yet</h3>
            <p className={`${tokens.text.helper} mb-6 max-w-md mx-auto`}>
              Audit events will appear here as users perform actions in your account
            </p>
          </Card>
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

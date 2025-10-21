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
  actor_display?: string | null;  // Display name of actor
  payload: Record<string, any>;
  metadata: Record<string, any>;
  timestamp: string;
  timestamp_relative?: string | null;  // Relative time display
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
  
  // Pagination state (Linear-style: start with 50, load more)
  const [pageSize, setPageSize] = useState<number>(50);
  const [currentPage, setCurrentPage] = useState<number>(1);
  
  // Filter state
  const [eventTypeFilter, setEventTypeFilter] = useState<string | null>(null);

  // Fetch audit activity with pagination and filters
  const { data: activityResponse, isLoading } = useFetchAuditActivity({
    limit: pageSize,
    offset: (currentPage - 1) * pageSize,
    event_types: eventTypeFilter ? [eventTypeFilter] : undefined
  });
  const events = activityResponse?.events || [];
  const totalCount = activityResponse?.count || 0;

  // Fetch audit stats
  const { data: statsData } = useFetchAuditStats(statsPeriod);
  
  // Calculate total pages
  const totalPages = Math.ceil(totalCount / pageSize);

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

  // Get entity display name from payload
  const getEntityDisplayName = (event: AuditEvent): string => {
    // Try common name fields in payload
    if (event.payload?.name) return event.payload.name;
    if (event.payload?.title) return event.payload.title;
    if (event.payload?.code) return event.payload.code;
    if (event.payload?.slug) return event.payload.slug;
    // Fallback to entity type
    return formatEntityType(event.entity_type);
  };

  // Table columns (Linear-style: Name | Action | Entity Type | User | Time)
  const columns: Column<AuditEvent>[] = useMemo(() => [
    {
      key: 'entity_name',
      label: 'Name',
      width: linearTokens.table.widths.primary,
      render: (event) => {
        const entityName = getEntityDisplayName(event);
        
        return (
          <div className="flex items-start gap-2">
            <Activity className="h-3.5 w-3.5 text-muted-foreground/40 mt-0.5 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <p className={`${linearTokens.text.body.primary} truncate`}>
                {entityName}
              </p>
            </div>
          </div>
        );
      }
    },
    {
      key: 'action',
      label: 'Action',
      width: linearTokens.table.widths.small,
      render: (event) => {
        const badge = getEventTypeBadge(event.event_type);
        return (
          <Badge variant={badge.variant} className="text-xs">
            {badge.text}
          </Badge>
        );
      }
    },
    {
      key: 'entity_type',
      label: 'Entity Type',
      width: linearTokens.table.widths.secondary,
      render: (event) => (
        <div className="flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5 text-muted-foreground/40" />
          <span className={linearTokens.text.body.small}>
            {formatEntityType(event.entity_type)}
          </span>
        </div>
      )
    },
    {
      key: 'actor',
      label: 'User',
      width: linearTokens.table.widths.secondary,
      render: (event) => {
        const displayName = event.actor_display || (event.actor_id ? 'User' : 'System');
        const isSystem = !event.actor_id;
        
        return (
          <div className="flex items-center gap-1.5">
            {isSystem ? (
              <Database className="h-3.5 w-3.5 text-muted-foreground/40" />
            ) : (
              <User className="h-3.5 w-3.5 text-muted-foreground/40" />
            )}
            <span className={linearTokens.text.body.small}>
              {displayName}
            </span>
          </div>
        );
      }
    },
    {
      key: 'timestamp',
      label: 'Time',
      width: linearTokens.table.widths.secondary,
      render: (event) => {
        // Use relative time from API if available, otherwise calculate it
        const relativeTime = event.timestamp_relative || 
          formatDistanceToNow(new Date(event.timestamp), { addSuffix: true });
        
        return (
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-muted-foreground/40" />
            <span className={linearTokens.text.body.small}>
              {relativeTime}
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

          {/* Event Filters Section */}
          {statsData?.by_event_type && Object.keys(statsData.by_event_type).length > 0 && (
            <div className={linearTokens.sidebar.section.container}>
              <h3 className={linearTokens.sidebar.section.header}>Filter by Event</h3>
              <div className="space-y-1">
                {/* All Events Filter */}
                <button
                  onClick={() => {
                    setEventTypeFilter(null);
                    setCurrentPage(1); // Reset to first page
                  }}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md transition-colors ${
                    !eventTypeFilter 
                      ? 'bg-muted text-foreground' 
                      : 'hover:bg-muted/50 text-muted-foreground'
                  }`}
                >
                  <span className={linearTokens.text.body.small}>All Events</span>
                  <Badge variant="secondary" className="text-xs">{totalCount}</Badge>
                </button>
                
                {/* Event Type Filters */}
                {Object.entries(statsData.by_event_type).slice(0, 8).map(([eventType, count]) => (
                  <button
                    key={eventType}
                    onClick={() => {
                      setEventTypeFilter(eventType);
                      setCurrentPage(1); // Reset to first page when filtering
                    }}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md transition-colors ${
                      eventTypeFilter === eventType
                        ? 'bg-muted text-foreground' 
                        : 'hover:bg-muted/50 text-muted-foreground'
                    }`}
                  >
                    <span className={linearTokens.text.body.small}>{eventType}</span>
                    <Badge variant="secondary" className="text-xs">{count}</Badge>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )
    }
  ], [statsData, totalCount, eventTypeFilter]);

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
          <p className={linearTokens.text.body.small}>
            All account activity is automatically tracked and stored. Events are immutable and cannot be deleted.
          </p>
        </div>

        {/* Audit Events Table */}
        {isLoading ? (
          <div className="p-12 text-center">
            <Activity className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3 animate-pulse" />
            <p className={linearTokens.text.body.secondary}>Loading audit events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="p-16 text-center">
            <Activity className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className={`${linearTokens.text.body.primary} mb-2`}>No audit events yet</h3>
            <p className={`${linearTokens.text.body.secondary} max-w-md mx-auto`}>
              Audit events will appear here as users perform actions in your account
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <DataTable
              data={events}
              columns={columns}
              selectedItem={selectedEvent}
              onSelectItem={(event) => setSelectedEvent(event)}
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pageSize}
              totalCount={totalCount}
              onPageChange={(page) => setCurrentPage(page)}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1); // Reset to first page when changing page size
              }}
              emptyMessage={eventTypeFilter ? `No ${eventTypeFilter} events found.` : "No audit events found."}
              getItemId={(event) => event.id}
            />
            
            {/* Page Size Options (Linear-style) */}
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <span className={linearTokens.text.body.small}>Show:</span>
                {[25, 50, 100, 200].map((size) => (
                  <button
                    key={size}
                    onClick={() => {
                      setPageSize(size);
                      setCurrentPage(1);
                    }}
                    className={`px-2 py-1 rounded text-xs transition-colors ${
                      pageSize === size
                        ? 'bg-muted text-foreground font-medium'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              
              <span className={linearTokens.text.body.small}>
                {events.length} of {totalCount} events
              </span>
            </div>
          </div>
        )}
      </div>
    </IQPanelView>
  );
}

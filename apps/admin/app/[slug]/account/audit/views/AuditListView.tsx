'use client';

import { useMemo, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Activity, Clock, User, Database, FileText, Info } from 'lucide-react';

import {
  Button, Badge, DataTable,
  IQPanelView, type Column, PageHeader,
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
  
  // Infinite scroll state (Linear-style: load more)
  const [itemsToShow, setItemsToShow] = useState<number>(50);
  
  // Filter state (multiple filters)
  const [eventTypeFilter, setEventTypeFilter] = useState<string | null>(null);
  const [entityTypeFilter, setEntityTypeFilter] = useState<string | null>(null);
  const [actionFilter, setActionFilter] = useState<string | null>(null);
  const [userFilter, setUserFilter] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState<string>('7');  // Default: Last 7 days

  // Fetch more data upfront for client-side filtering (500 events)
  // This is acceptable for audit logs - better UX than paginated server filtering
  const { data: activityResponse, isLoading } = useFetchAuditActivity({
    limit: 500,  // Fetch more data for better client-side filtering
    offset: 0
  });
  const allEvents = activityResponse?.events || [];

  // Fetch audit stats
  const { data: statsData } = useFetchAuditStats(90);  // Last 90 days for stats
  
  // Client-side filtering (ALL filters applied here)
  const filteredEvents = useMemo(() => {
    let filtered = allEvents;
    
    // Filter by time period
    if (timeFilter !== 'all') {
      const daysAgo = parseInt(timeFilter);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysAgo);
      
      filtered = filtered.filter(e => new Date(e.timestamp) >= cutoffDate);
    }
    
    // Filter by entity type
    if (entityTypeFilter) {
      filtered = filtered.filter(e => e.entity_type === entityTypeFilter);
    }
    
    // Filter by action
    if (actionFilter) {
      filtered = filtered.filter(e => {
        if (actionFilter === 'created') return e.event_type.includes('created');
        if (actionFilter === 'updated') return e.event_type.includes('updated');
        if (actionFilter === 'deleted') return e.event_type.includes('deleted');
        if (actionFilter === 'approved') return e.event_type.includes('approved');
        if (actionFilter === 'rejected') return e.event_type.includes('rejected');
        return true;
      });
    }
    
    // Filter by user
    if (userFilter) {
      if (userFilter === 'system') {
        filtered = filtered.filter(e => !e.actor_id);
      } else {
        filtered = filtered.filter(e => e.actor_id === userFilter);
      }
    }
    
    return filtered;
  }, [allEvents, timeFilter, entityTypeFilter, actionFilter, userFilter]);
  
  // Infinite scroll: Show first N items from filtered results
  const displayedEvents = useMemo(() => {
    return filteredEvents.slice(0, itemsToShow);
  }, [filteredEvents, itemsToShow]);
  
  const totalFilteredCount = filteredEvents.length;
  const totalCount = allEvents.length;
  const hasMore = displayedEvents.length < filteredEvents.length;
  
  // Reset itemsToShow when filters change
  const resetScroll = () => {
    setItemsToShow(50);
  };
  
  // Extract unique values for filter dropdowns (from all events, not filtered)
  const uniqueEntityTypes = useMemo(() => {
    const types = new Set(allEvents.map(e => e.entity_type));
    return Array.from(types).sort();
  }, [allEvents]);
  
  const uniqueUsers = useMemo(() => {
    const users = new Map<string, string>();
    allEvents.forEach((e: AuditEvent) => {
      if (e.actor_id && e.actor_display) {
        users.set(e.actor_id, e.actor_display);
      }
    });
    return Array.from(users.entries()).map(([id, name]) => ({ id, name }));
  }, [allEvents]);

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
      width: '300px',  // Fixed width for better alignment
      render: (event) => {
        const entityName = getEntityDisplayName(event);
        
        return (
          <div className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-muted-foreground/40 flex-shrink-0" />
            <p className={`${linearTokens.text.body.primary} truncate`}>
              {entityName}
            </p>
          </div>
        );
      }
    },
    {
      key: 'action',
      label: 'Action',
      width: '100px',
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
      label: 'Type',
      width: '160px',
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
      width: '180px',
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
      width: '160px',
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
      id: 'export-audit',
      label: 'Export Audit Log',
      description: 'Download audit events as CSV',
      onClick: () => {}
    }
  ], []);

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
        {/* Top Filter Bar (Linear-style) */}
        <div className="flex items-center justify-between gap-3">
          {/* Info text + active filters count */}
          <div className="flex items-center gap-2">
            <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
            <p className={linearTokens.text.body.small}>
              {totalFilteredCount === totalCount 
                ? `${totalCount} events` 
                : `Showing ${totalFilteredCount} of ${totalCount} events`}
              {(entityTypeFilter || actionFilter || userFilter || timeFilter !== '7') && (
                <span className="text-primary ml-1">
                  • {[entityTypeFilter, actionFilter, userFilter, timeFilter !== '7' ? true : null].filter(Boolean).length} filter(s) active
                </span>
              )}
            </p>
          </div>
          
          {/* Multiple filters (Linear-style) */}
          <div className="flex items-center gap-2">
            {/* Time Period Filter */}
            <select
              value={timeFilter}
              onChange={(e) => {
                setTimeFilter(e.target.value);
                resetScroll();
              }}
              className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <option value="1">Last 24 hours</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="all">All time</option>
            </select>
            
            {/* Entity Type Filter */}
            <select
              value={entityTypeFilter || 'all'}
              onChange={(e) => {
                setEntityTypeFilter(e.target.value === 'all' ? null : e.target.value);
                resetScroll();
              }}
              className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <option value="all">All Types</option>
              {uniqueEntityTypes.map((type) => (
                <option key={type} value={type}>
                  {formatEntityType(type)}
                </option>
              ))}
            </select>
            
            {/* Action Filter */}
            <select
              value={actionFilter || 'all'}
              onChange={(e) => {
                setActionFilter(e.target.value === 'all' ? null : e.target.value);
                resetScroll();
              }}
              className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <option value="all">All Actions</option>
              <option value="created">Created</option>
              <option value="updated">Updated</option>
              <option value="deleted">Deleted</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            
            {/* User Filter */}
            <select
              value={userFilter || 'all'}
              onChange={(e) => {
                setUserFilter(e.target.value === 'all' ? null : e.target.value);
                resetScroll();
              }}
              className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <option value="all">All Users</option>
              <option value="system">System</option>
              {uniqueUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
            
            {/* Clear Filters Button */}
            {(entityTypeFilter || actionFilter || userFilter || timeFilter !== '7') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setTimeFilter('7');
                  setEntityTypeFilter(null);
                  setActionFilter(null);
                  setUserFilter(null);
                  resetScroll();
                }}
                className="h-8 text-xs"
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Audit Events Table */}
        {isLoading ? (
          <div className="p-12 text-center">
            <Activity className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3 animate-pulse" />
            <p className={linearTokens.text.body.secondary}>Loading audit events...</p>
          </div>
        ) : allEvents.length === 0 ? (
          <div className="p-16 text-center">
            <Activity className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className={`${linearTokens.text.body.primary} mb-2`}>No audit events yet</h3>
            <p className={`${linearTokens.text.body.secondary} max-w-md mx-auto`}>
              Audit events will appear here as users perform actions in your account
            </p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-16 text-center">
            <Activity className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className={`${linearTokens.text.body.primary} mb-2`}>No events match your filters</h3>
            <p className={linearTokens.text.body.secondary}>
              Try adjusting your filters or clearing them to see more events
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Events List */}
            <div className="border border-border/40 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted/30 border-b border-border/40">
                  <tr>
                    <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '300px'}}>Name</th>
                    <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '100px'}}>Action</th>
                    <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '160px'}}>Type</th>
                    <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '180px'}}>User</th>
                    <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '160px'}}>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedEvents.map((event, index) => (
                    <tr 
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors ${
                        selectedEvent?.id === event.id ? 'bg-muted/50' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        {columns[0]?.render?.(event)}
                      </td>
                      <td className="px-4 py-3">
                        {columns[1]?.render?.(event)}
                      </td>
                      <td className="px-4 py-3">
                        {columns[2]?.render?.(event)}
                      </td>
                      <td className="px-4 py-3">
                        {columns[3]?.render?.(event)}
                      </td>
                      <td className="px-4 py-3">
                        {columns[4]?.render?.(event)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Load More Button (Linear-style) */}
            {hasMore && (
              <div className="flex justify-center py-4">
                <Button
                  variant="outline"
                  onClick={() => setItemsToShow(prev => prev + 50)}
                  className="h-9 text-sm"
                >
                  Load more ({filteredEvents.length - displayedEvents.length} remaining)
                </Button>
              </div>
            )}
            
            {/* Summary at bottom */}
            <div className="flex justify-center">
              <span className={linearTokens.text.body.small}>
                Showing {displayedEvents.length} of {totalFilteredCount} events
              </span>
            </div>
          </div>
        )}
      </div>
    </IQPanelView>
  );
}

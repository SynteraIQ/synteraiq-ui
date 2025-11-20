'use client';

import { useMemo, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Activity, Clock, User, Database, FileText, Info, Download, Filter } from 'lucide-react';

import {
  Button, Badge,
  IQPanelView, LinearTable, LinearTableColumn,
  linearTokens,
  getAccountModuleIcon,
  ChatButton
} from '@synteraiq/design-system';
import { useAuth } from '@/src/shared/providers/AuthContext';
import { useFetchAuditActivity } from '@/src/features/shared/audit/api/use-fetch-audit-activity';
import { useFetchAuditStats } from '@/src/features/shared/audit/api/use-fetch-audit-stats';

interface AuditEvent {
  id: string;
  event_type: string;
  entity_type: string;
  entity_id: string;
  account_id: string;
  actor_id: string | null;
  actor_display?: string | null;  // Display name of actor
  payload: Record<string, unknown>;
  metadata: Record<string, unknown>;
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

  // Get event type badge variant with light, vibrant colors
  const getEventTypeBadge = (eventType: string) => {
    if (eventType.includes('created')) return { 
      variant: 'default' as const, 
      text: 'Created',
      className: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200'
    };
    if (eventType.includes('updated')) return { 
      variant: 'default' as const, 
      text: 'Updated',
      className: 'bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200'
    };
    if (eventType.includes('deleted')) return { 
      variant: 'default' as const, 
      text: 'Deleted',
      className: 'bg-red-100 text-red-700 hover:bg-red-100 border-red-200'
    };
    if (eventType.includes('approved')) return { 
      variant: 'default' as const, 
      text: 'Approved',
      className: 'bg-green-100 text-green-700 hover:bg-green-100 border-green-200'
    };
    if (eventType.includes('rejected')) return { 
      variant: 'default' as const, 
      text: 'Rejected',
      className: 'bg-orange-100 text-orange-700 hover:bg-orange-100 border-orange-200'
    };
    if (eventType.includes('assigned')) return { 
      variant: 'default' as const, 
      text: 'Assigned',
      className: 'bg-purple-100 text-purple-700 hover:bg-purple-100 border-purple-200'
    };
    if (eventType.includes('submitted')) return { 
      variant: 'default' as const, 
      text: 'Submitted',
      className: 'bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-indigo-200'
    };
    // Everything else is neutral with light gray
    return { 
      variant: 'secondary' as const, 
      text: formatEventType(eventType),
      className: 'bg-gray-100 text-gray-700 hover:bg-gray-100 border-gray-200'
    };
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

  // Get entity type color and icon
  const getEntityTypeInfo = (entityType: string): { color: string; icon: React.ReactNode } => {
    if (entityType.includes('proposal')) return { 
      color: 'text-purple-500', 
      icon: <FileText className="h-3.5 w-3.5 text-purple-500" />
    };
    if (entityType.includes('project')) return { 
      color: 'text-blue-500', 
      icon: <FileText className="h-3.5 w-3.5 text-blue-500" />
    };
    if (entityType.includes('user')) return { 
      color: 'text-green-500', 
      icon: getAccountModuleIcon('users', 'h-3.5 w-3.5 text-green-500')
    };
    if (entityType.includes('role')) return { 
      color: 'text-orange-500', 
      icon: getAccountModuleIcon('roles', 'h-3.5 w-3.5 text-orange-500')
    };
    if (entityType.includes('department')) return { 
      color: 'text-indigo-500', 
      icon: getAccountModuleIcon('departments', 'h-3.5 w-3.5 text-indigo-500')
    };
    if (entityType.includes('workspace')) return { 
      color: 'text-teal-500', 
      icon: getAccountModuleIcon('business-units', 'h-3.5 w-3.5 text-teal-500')
    };
    if (entityType.includes('approval')) return { 
      color: 'text-emerald-500', 
      icon: <FileText className="h-3.5 w-3.5 text-emerald-500" />
    };
    if (entityType.includes('workflow')) return { 
      color: 'text-pink-500', 
      icon: <FileText className="h-3.5 w-3.5 text-pink-500" />
    };
    return { 
      color: 'text-muted-foreground/60', 
      icon: <FileText className="h-3.5 w-3.5 text-muted-foreground/60" />
    };
  };

  // Get entity display name from payload
  const getEntityDisplayName = (event: AuditEvent): string => {
    // Try common name fields in payload with type guards
    if (event.payload?.name && typeof event.payload.name === 'string') return event.payload.name;
    if (event.payload?.title && typeof event.payload.title === 'string') return event.payload.title;
    if (event.payload?.code && typeof event.payload.code === 'string') return event.payload.code;
    if (event.payload?.slug && typeof event.payload.slug === 'string') return event.payload.slug;
    // Fallback to entity type
    return formatEntityType(event.entity_type);
  };

  // Table columns (Linear-style: Name | Action | Entity Type | User | Time)
  const columns: LinearTableColumn<AuditEvent>[] = useMemo(() => [
    {
      key: 'entity_name',
      label: 'Name',
      render: (event) => {
        const entityName = getEntityDisplayName(event);
        const { color, icon } = getEntityTypeInfo(event.entity_type);
        
        return (
          <div className="flex items-center gap-2">
            <span className="flex-shrink-0">{icon}</span>
            <p className={`${linearTokens.text.body.primary} truncate font-medium`}>
              {entityName}
            </p>
          </div>
        );
      }
    },
    {
      key: 'action',
      label: 'Action',
      render: (event) => {
        const badge = getEventTypeBadge(event.event_type);
        return (
          <Badge variant={badge.variant} className={`text-xs font-medium ${badge.className}`}>
            {badge.text}
          </Badge>
        );
      }
    },
    {
      key: 'entity_type',
      label: 'Type',
      render: (event) => {
        const { color } = getEntityTypeInfo(event.entity_type);
        return (
          <span className={`${linearTokens.text.body.small} ${color} font-medium`}>
            {formatEntityType(event.entity_type)}
          </span>
        );
      }
    },
    {
      key: 'actor',
      label: 'User',
      render: (event) => {
        const displayName = event.actor_display || (event.actor_id ? 'User' : 'System');
        const isSystem = !event.actor_id;
        
        return (
          <div className="flex items-center gap-1.5">
            {isSystem ? (
              <Database className="h-3.5 w-3.5 text-gray-500" />
            ) : (
              <span className="flex-shrink-0">
                {getAccountModuleIcon('users', 'h-3.5 w-3.5 text-blue-500')}
              </span>
            )}
            <span className={`${linearTokens.text.body.small} ${isSystem ? 'text-gray-500' : 'text-blue-500'} font-medium`}>
              {displayName}
            </span>
          </div>
        );
      }
    },
    {
      key: 'timestamp',
      label: 'Time',
      render: (event) => {
        // Use relative time from API if available, otherwise calculate it
        const relativeTime = event.timestamp_relative || 
          formatDistanceToNow(new Date(event.timestamp), { addSuffix: true });
        
        return (
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            <span className={`${linearTokens.text.body.small} text-slate-600 font-medium`}>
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
      {/* Unified Toolbar: Actions - On the right */}
      <div className="flex items-center justify-end gap-2 mb-4">
        <ChatButton size="sm" className="h-8 text-xs" />
      </div>

      {/* Top Filter Bar (Linear-style) */}
      <div className="flex items-center justify-between gap-3 mb-4 p-3 rounded-lg bg-gradient-to-r from-blue-50/50 via-purple-50/30 to-pink-50/50 border border-border/40">
        {/* Info text + active filters count */}
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-blue-500" />
          <p className={`${linearTokens.text.body.small} font-medium`}>
            {totalFilteredCount === totalCount 
              ? `${totalCount} events` 
              : `Showing ${totalFilteredCount} of ${totalCount} events`}
            {(entityTypeFilter || actionFilter || userFilter || timeFilter !== '7') && (
              <span className="text-purple-600 ml-1">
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
            <table className="w-full table-fixed">
              <colgroup>
                <col className="w-[30%]" />{/* Name */}
                <col className="w-[15%]" />{/* Action */}
                <col className="w-[14%]" />{/* Type */}
                <col className="w-[18%]" />{/* User */}
                <col className="w-[20%]" />{/* Time */}
                <col className="w-[3%]" />{/* Actions */}
              </colgroup>
              <thead className="bg-muted/30 border-b border-border/40">
                <tr>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Name</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Action</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Type</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">User</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Time</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                  {displayedEvents.map((event, index) => (
                    <tr 
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      className={`border-b border-border/20 hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-purple-50/20 cursor-pointer transition-all duration-200 ${
                        selectedEvent?.id === event.id ? 'bg-gradient-to-r from-blue-50/50 to-purple-50/30' : ''
                      }`}
                    >
                    <td className="px-0 py-2 truncate">
                      <div className="truncate">
                        {columns[0]?.render?.(event)}
                      </div>
                    </td>
                    <td className="px-0 py-2">
                      {columns[1]?.render?.(event)}
                    </td>
                    <td className="px-0 py-2 truncate">
                      <div className="truncate">
                        {columns[2]?.render?.(event)}
                      </div>
                    </td>
                    <td className="px-0 py-2 truncate">
                      <div className="truncate">
                        {columns[3]?.render?.(event)}
                      </div>
                    </td>
                    <td className="px-0 py-2 truncate">
                      <div className="truncate">
                        {columns[4]?.render?.(event)}
                      </div>
                    </td>
                    <td className="px-0 py-2">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEvent(event);
                          }}
                          className="h-8 w-8 p-0 text-blue-500 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Info className="h-3.5 w-3.5" />
                        </Button>
                      </div>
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
    </IQPanelView>
  );
}

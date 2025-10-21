import { AopProject } from '@/src/features/projects/model/types';
import { Badge, Button, formatCurrency, getStatusBadgeVariant, type SemanticStatus, linearTokens } from "@synteraiq/design-system";
import { FolderOpen, Info } from 'lucide-react';
import React, { useState, useMemo } from 'react';

// Column type definition
interface Column<T> {
  key: string;
  label: string;
  width?: string;
  className?: string;
  render: (item: T) => React.ReactNode;
}

interface ProjectListProps {
    project: AopProject[];
    selectedProject: AopProject | null;
    onSelectProject: (project: AopProject) => void;
}

export function ProjectList({
    project,
    selectedProject,
    onSelectProject,
}: ProjectListProps) {
  // Infinite scroll state (Linear-style)
  const [itemsToShow, setItemsToShow] = useState<number>(50);
  
  // Filter state
  const [timeFilter, setTimeFilter] = useState<string>('30');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Client-side filtering
  const filteredProjects = useMemo(() => {
    let filtered = project;
    
    // Time filter (if created_at exists)
    if (timeFilter !== 'all') {
      const daysAgo = parseInt(timeFilter);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - daysAgo);
      filtered = filtered.filter(p => {
        if (!p.created_at) return true; // Include if no date
        // Parse DD/MM/YYYY format from backend
        let createdDate = new Date();
        const parts = p.created_at.split('/');
        if (parts.length === 3) {
          createdDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
        }
        return createdDate >= cutoff;
      });
    }
    
    // Status filter
    if (statusFilter) {
      filtered = filtered.filter(p => p.status === statusFilter);
    }
    
    // Type filter
    if (typeFilter) {
      filtered = filtered.filter(p => p.type === typeFilter);
    }
    
    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.project_no?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.department_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.department?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return filtered;
  }, [project, timeFilter, statusFilter, typeFilter, searchQuery]);
  
  // Infinite scroll
  const displayedProjects = useMemo(() => {
    return filteredProjects.slice(0, itemsToShow);
  }, [filteredProjects, itemsToShow]);
  
  const hasMore = displayedProjects.length < filteredProjects.length;
  const totalCount = project.length;
  const totalFilteredCount = filteredProjects.length;
  
  // Reset scroll when filters change
  const resetScroll = () => setItemsToShow(50);
  
  // Extract unique values
  const uniqueStatuses = useMemo(() => {
    return Array.from(new Set(project.map(p => p.status))).filter(Boolean);
  }, [project]);
  
  const uniqueTypes = useMemo(() => {
    return Array.from(new Set(project.map(p => p.type))).filter(Boolean);
  }, [project]);
  
  // Format status for display
  const formatStatus = (status: string) => {
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const columns: Column<AopProject>[] = [
    {
      key: 'project',
      label: 'Project',
      width: linearTokens.table.widths.primary,
      render: (project: AopProject) => (
        <div className={linearTokens.table.column.iconText.textContainer}>
          <p className={linearTokens.table.column.iconText.primary}>{project.name}</p>
          <p className={linearTokens.table.column.iconText.secondary}>
            {project.project_no || 'No ID'} • {project.department_name || project.department || 'No Dept'}
          </p>
        </div>
      )
    },
    {
      key: 'total_budget',
      label: 'Budget',
      width: linearTokens.table.widths.secondary,
      render: (project: AopProject) => (
        <span className="text-sm font-medium text-foreground">
          {project.budgetDisplay || formatCurrency(project.total_budget || 0)}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      width: linearTokens.table.widths.small,
      render: (project: AopProject) => {
        const semantic: SemanticStatus = project.statusSemantic || 'neutral';
        const statusLabel = project.statusLabel || project.status || 'Unknown';
        return (
          <Badge variant={getStatusBadgeVariant(semantic)}>
            {statusLabel}
          </Badge>
        );
      }
    },
    {
      key: 'type',
      label: 'Type',
      width: linearTokens.table.widths.small,
      render: (project: AopProject) => (
        <span className={linearTokens.table.column.text.primary}>
          {project.type || '—'}
        </span>
      )
    },
  ];

  return (
    <div className="space-y-3">
      {/* Top Filter Bar (Linear-style) */}
      <div className="flex items-center justify-between gap-3">
        {/* Left: Info + count */}
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
          <p className={linearTokens.text.body.small}>
            {totalFilteredCount === totalCount 
              ? `${totalCount} projects` 
              : `Showing ${totalFilteredCount} of ${totalCount} projects`}
            {(statusFilter || typeFilter || timeFilter !== '30' || searchQuery) && (
              <span className="text-primary ml-1">
                • {[statusFilter, typeFilter, timeFilter !== '30' ? true : null, searchQuery ? true : null].filter(Boolean).length} filter(s) active
              </span>
            )}
          </p>
        </div>
        
        {/* Right: Filters */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); resetScroll(); }}
            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors w-48"
          />
          
          {/* Time Filter */}
          <select
            value={timeFilter}
            onChange={(e) => { setTimeFilter(e.target.value); resetScroll(); }}
            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="all">All time</option>
          </select>
          
          {/* Status Filter */}
          <select
            value={statusFilter || 'all'}
            onChange={(e) => { setStatusFilter(e.target.value === 'all' ? null : e.target.value); resetScroll(); }}
            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
          >
            <option value="all">All Status</option>
            {uniqueStatuses.map((status) => (
              <option key={status} value={status}>{formatStatus(status)}</option>
            ))}
          </select>
          
          {/* Type Filter */}
          <select
            value={typeFilter || 'all'}
            onChange={(e) => { setTypeFilter(e.target.value === 'all' ? null : e.target.value); resetScroll(); }}
            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
          >
            <option value="all">All Types</option>
            {uniqueTypes.map((type) => (
              <option key={type || 'unknown'} value={type || 'unknown'}>{formatStatus(type || 'unknown')}</option>
            ))}
          </select>
          
          {/* Clear Button */}
          {(statusFilter || typeFilter || timeFilter !== '30' || searchQuery) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTimeFilter('30');
                setStatusFilter(null);
                setTypeFilter(null);
                setSearchQuery('');
                resetScroll();
              }}
              className="h-8 text-xs"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Projects Table */}
      {filteredProjects.length === 0 ? (
        <div className="p-16 text-center">
          <FolderOpen className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className={`${linearTokens.text.body.primary} mb-2`}>
            {searchQuery || statusFilter || typeFilter ? 'No projects match your filters' : 'No projects yet'}
          </h3>
          <p className={linearTokens.text.body.secondary}>
            {searchQuery || statusFilter || typeFilter 
              ? 'Try adjusting your filters' 
              : 'Projects will appear here when uploaded'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Table */}
          <div className="border border-border/40 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/30 border-b border-border/40">
                <tr>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '300px'}}>Project</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '140px'}}>Budget</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '120px'}}>Status</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '120px'}}>Type</th>
                </tr>
              </thead>
              <tbody>
                {displayedProjects.map((proj) => (
                  <tr 
                    key={proj.id}
                    onClick={() => onSelectProject(proj)}
                    className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors ${
                      selectedProject?.id === proj.id ? 'bg-muted/50' : ''
                    }`}
                  >
                    <td className="px-4 py-3">{columns[0]?.render?.(proj)}</td>
                    <td className="px-4 py-3">{columns[1]?.render?.(proj)}</td>
                    <td className="px-4 py-3">{columns[2]?.render?.(proj)}</td>
                    <td className="px-4 py-3">{columns[3]?.render?.(proj)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center py-4">
              <Button
                variant="outline"
                onClick={() => setItemsToShow(prev => prev + 50)}
                className="h-9 text-sm"
              >
                Load more ({filteredProjects.length - displayedProjects.length} remaining)
              </Button>
            </div>
          )}
          
          {/* Summary */}
          <div className="flex justify-center">
            <span className={linearTokens.text.body.small}>
              Showing {displayedProjects.length} of {totalFilteredCount} projects
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
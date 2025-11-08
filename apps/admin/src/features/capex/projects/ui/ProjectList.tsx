import { AopProject } from '@/src/features/capex/projects/model/types';
import { Badge, Button, getStatusBadgeVariant, type SemanticStatus, linearTokens, LinearTableColumn, Input } from "@synteraiq/design-system";
import { FolderOpen, Info, Search, Filter } from 'lucide-react';
import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';

interface ProjectListProps {
    project?: AopProject[];
    selectedProject: AopProject | null;
    onSelectProject: (project: AopProject) => void;
    additionalActions?: React.ReactNode;
}

export function ProjectList({
    project = [],
    selectedProject,
    onSelectProject,
    additionalActions,
}: ProjectListProps) {
  // Ensure project is always an array
  const safeProjects = Array.isArray(project) ? project : [];

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Infinite scroll state (Linear-style) - reduced to 10 initial items
  const [itemsToShow, setItemsToShow] = useState<number>(10);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Filter and search projects
  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return safeProjects;

    const query = searchQuery.toLowerCase();
    return safeProjects.filter(proj =>
      proj.name?.toLowerCase().includes(query) ||
      proj.project_no?.toLowerCase().includes(query) ||
      proj.department_name?.toLowerCase().includes(query) ||
      proj.department?.toLowerCase().includes(query) ||
      proj.type?.toLowerCase().includes(query)
    );
  }, [safeProjects, searchQuery]);

  // Display limited items with infinite scroll
  const displayedProjects = useMemo(() => {
    return filteredProjects.slice(0, itemsToShow);
  }, [filteredProjects, itemsToShow]);

  const hasMore = displayedProjects.length < filteredProjects.length;
  const totalCount = filteredProjects.length;

  // Infinite scroll handler
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    const bottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 100;

    if (bottom && hasMore && itemsToShow < filteredProjects.length) {
      setItemsToShow(prev => Math.min(prev + 10, filteredProjects.length));
    }
  }, [hasMore, itemsToShow, filteredProjects.length]);

  // Reset items when search changes
  useEffect(() => {
    setItemsToShow(10);
  }, [searchQuery]);

  const columns: LinearTableColumn<AopProject>[] = [
    {
      key: 'project',
      label: 'Project',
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
      render: (project: AopProject) => (
        <span className="text-sm font-medium text-foreground">
          {project.total_budget_display || project.budgetDisplay || '₹0'}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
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
      render: (project: AopProject) => (
        <span className={linearTokens.table.column.text.primary}>
          {project.type || '—'}
        </span>
      )
    },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Top Filter Bar (Linear-style) */}
      <div className="flex items-center justify-between gap-3 mb-3 flex-shrink-0">
        {/* Left: Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-sm"
            />
          </div>
        </div>

        {/* Right: Info + count + additional actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
            <p className={linearTokens.text.body.small}>
              {totalCount} {totalCount === safeProjects.length ? 'projects' : `of ${safeProjects.length} projects`}
            </p>
          </div>
          {additionalActions}
        </div>
      </div>

      {/* Projects Table with Infinite Scroll */}
      {safeProjects.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <FolderOpen className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className={`${linearTokens.text.body.primary} mb-2`}>
              No projects yet
            </h3>
            <p className={linearTokens.text.body.secondary}>
              Projects will appear here when uploaded
            </p>
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Search className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className={`${linearTokens.text.body.primary} mb-2`}>
              No projects found
            </h3>
            <p className={linearTokens.text.body.secondary}>
              Try adjusting your search
            </p>
          </div>
        </div>
      ) : (
        <div
          className="flex-1 overflow-y-auto pb-32"
          onScroll={handleScroll}
          ref={scrollRef}
        >
          {/* Table */}
          <div className="border border-border/40 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/30 border-b border-border/40 sticky top-0">
                <tr>
                  <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">Project</th>
                  <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">Budget</th>
                  <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">Type</th>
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
                    <td className="px-3 py-2.5">{columns[0]?.render?.(proj)}</td>
                    <td className="px-3 py-2.5">{columns[1]?.render?.(proj)}</td>
                    <td className="px-3 py-2.5">{columns[2]?.render?.(proj)}</td>
                    <td className="px-3 py-2.5">{columns[3]?.render?.(proj)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Loading indicator for infinite scroll */}
          {hasMore && (
            <div className="flex justify-center py-4">
              <span className={`${linearTokens.text.body.small} text-muted-foreground`}>
                Scroll for more • Showing {displayedProjects.length} of {totalCount}
              </span>
            </div>
          )}

          {/* End of list */}
          {!hasMore && displayedProjects.length > 10 && (
            <div className="flex justify-center py-4">
              <span className={`${linearTokens.text.body.small} text-muted-foreground`}>
                All {totalCount} projects loaded
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
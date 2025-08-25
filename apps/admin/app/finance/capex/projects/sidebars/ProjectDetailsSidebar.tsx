'use client';

import { beautifyText, StatusBadge, Badge, formatCurrencyCompact } from '@synteraiq/design-system';
import {
  FileText,
  Building2,
  AlertCircle,
  Calendar,
  Hash,
  Target
} from 'lucide-react';
import { useProjectIQ } from '../ProjectIQContext';

export function ProjectDetailsSidebar() {
  const { selectedProject } = useProjectIQ();

  if (!selectedProject) {
    return (
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-4 border-b bg-gradient-to-r from-background to-muted/10">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-4 w-4 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Project Details
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Select a project to view details
          </p>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Select a project from the list to view details</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-background to-muted/10">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-base font-semibold text-foreground mb-1">
              {selectedProject.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              {beautifyText(selectedProject.project_no)}
            </p>
          </div>
          <StatusBadge
            status={selectedProject.status as any}
            className="ml-2"
          />
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-6">

          {/* Basic Information */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Hash className="h-4 w-4" />
              Basic Information
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-2">
                <Building2 className="h-3 w-3 text-muted-foreground mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">Department</p>
                  <p className="text-xs font-medium text-foreground truncate">
                    {selectedProject.department_name || selectedProject.department || 'N/A'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <AlertCircle className="h-3 w-3 text-muted-foreground mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">Priority</p>
                  <div className="mt-1">
                    {selectedProject.priority ? (
                      <Badge variant={
                        selectedProject.priority?.toLowerCase().includes('high') || 
                        selectedProject.priority?.toLowerCase().includes('critical') ? 'destructive' :
                        selectedProject.priority?.toLowerCase().includes('medium') ? 'secondary' :
                        'outline'
                      } className="text-xs px-1 py-0">
                        {selectedProject.priority}
                      </Badge>
                    ) : (
                      <span className="text-xs text-foreground">-</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <FileText className="h-3 w-3 text-muted-foreground mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">Type</p>
                  <p className="text-xs font-medium text-foreground truncate">
                    {selectedProject.type || 'N/A'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Target className="h-3 w-3 text-muted-foreground mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">Nature</p>
                  <p className="text-xs font-medium text-foreground truncate">
                    {selectedProject.nature || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>

     
          {/* Description */}
          {selectedProject.description && (
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Description
              </h4>
              <div className="text-sm text-muted-foreground leading-relaxed bg-muted/50 p-3 rounded-lg">
                {selectedProject.description}
              </div>
            </div>
          )}


          {/* Year-wise Breakdown */}
          {selectedProject.years && selectedProject.years.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Year-wise Breakdown
              </h4>
              <div className="space-y-3">
                {selectedProject.years.map((year) => (
                  <div key={year.fiscal_year} className="p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="text-sm font-medium text-foreground">FY {year.fiscal_year}</h5>
                      <Badge variant="outline" className="text-xs">
                        {year.fiscal_year}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-muted-foreground">Planned</p>
                        <p className="font-medium">{formatCurrencyCompact(year.planned)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Approved</p>
                        <p className="font-medium">{formatCurrencyCompact(year.approved)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Actuals</p>
                        <p className="font-medium">{formatCurrencyCompact(year.actuals)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Likely</p>
                        <p className="font-medium">{formatCurrencyCompact(year.likely)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Timeline
            </h4>
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-start gap-2">
                <Calendar className="h-3 w-3 text-muted-foreground mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-xs font-medium text-foreground">
                    {selectedProject.created_at ? new Date(selectedProject.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : '-'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Calendar className="h-3 w-3 text-muted-foreground mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <p className="text-xs font-medium text-foreground">
                    {selectedProject.updated_at ? new Date(selectedProject.updated_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
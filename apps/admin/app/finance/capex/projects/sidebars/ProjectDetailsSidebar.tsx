'use client';

import { StatusBadge, Badge, formatDate, formatCurrencyCompact, cn } from '@synteraiq/design-system';
import {
  FileText,
  Building2,
  AlertCircle,
  Calendar,
  Hash,
  Target,
  TrendingUp,
  DollarSign,
  Layers,
  Clock
} from 'lucide-react';
import { useProjectIQ } from '@/src/providers/ProjectIQContext';

export function ProjectDetailsSidebar() {
  const { selectedProject } = useProjectIQ();

  if (!selectedProject) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select a project from the list to view details</p>
      </div>
    );
  }

  const formatCurrencyDisplay = (amount?: string | number | null) => {
    if (!amount) return '0';
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return '0';
    return numAmount.toFixed(1);
  };

  const formatDateDisplay = (dateString?: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold text-foreground">Project</h1>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-6 py-6 space-y-8">

          {/* Basic Information */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">OVERVIEW</h2>

            <div className="space-y-5">
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">Name</p>
                <p className="text-sm font-semibold">
                  {selectedProject.name}
                </p>
              </div>

              {selectedProject.description && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Description</p>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {selectedProject.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Project Number</p>
                  <p className="text-sm font-medium">
                    {selectedProject.project_no || '-'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Department</p>
                  <p className="text-sm font-medium">
                    {selectedProject.department_name || selectedProject.department || '-'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Priority</p>
                  <p className="text-sm font-medium capitalize">
                    {selectedProject.priority || 'Medium'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Type</p>
                  <p className="text-sm font-medium">
                    {selectedProject.type || '-'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Nature</p>
                  <p className="text-sm font-medium">
                    {selectedProject.nature || '-'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Financial Year</p>
                  <p className="text-sm font-medium">
                    {(selectedProject as any).fiscal_year ? `FY ${(selectedProject as any).fiscal_year}` : '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>

        
          {/* Metadata */}
          {(selectedProject.created_at || selectedProject.updated_at) && (
            <div className="space-y-4 pt-4 border-t">
              <div className="grid grid-cols-2 gap-x-6 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">Created</p>
                  <p className="text-xs">{formatDateDisplay(selectedProject.created_at)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">Updated</p>
                  <p className="text-xs">{formatDateDisplay(selectedProject.updated_at)}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
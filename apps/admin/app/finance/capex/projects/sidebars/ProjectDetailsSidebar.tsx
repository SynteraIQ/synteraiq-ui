'use client';

import { beautifyText, StatusBadge, Badge, formatCurrencyCompact } from '@synteraiq/design-system';
import {
  FileText,
  DollarSign,
  Building2,
  AlertCircle
} from 'lucide-react';
import { useProjectIQ } from '../ProjectIQContext';
import { DetailItem, DetailSection } from './DetailItem';

export function ProjectDetailsSidebar() {
  const { selectedProject } = useProjectIQ();

  if (!selectedProject) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select an project from the list to view details</p>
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
              {selectedProject.name || selectedProject.name}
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

          {/* Key Information Section */}
          <DetailSection title="Key Information" icon={FileText}>
            <div className="grid grid-cols-2 gap-4">
              <DetailItem
                label="Department"
                value={selectedProject.department_name || selectedProject.department || 'N/A'}
                icon={Building2}
              />
              <DetailItem
                label="Total Balance"
                value={selectedProject.total_balance ? formatCurrencyCompact(selectedProject.total_balance) : '-'}
                icon={DollarSign}
                valueClassName="text-primary font-semibold"
              />
              <DetailItem
                label="Priority"
                value={
                  selectedProject.priority ? (
                    <Badge variant={
                      selectedProject.priority === 'high' ? 'destructive' :
                        selectedProject.priority === 'medium' ? 'secondary' :
                          'outline'
                    }>
                      {selectedProject.priority}
                    </Badge>
                  ) : '-'
                }
                icon={AlertCircle}
              />
            </div>
          </DetailSection>

          {/* Description */}
          {selectedProject.description && (
            <DetailSection title="Description" icon={FileText}>
              <div className="text-sm text-muted-foreground leading-relaxed">
                {selectedProject.description}
              </div>
            </DetailSection>
          )}
        </div>
      </div>
    </div>
  );
}
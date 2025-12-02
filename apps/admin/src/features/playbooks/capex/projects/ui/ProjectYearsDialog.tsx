'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  LinearTable,
  LinearTableColumn,
} from '@synteraiq/design-system';
import { Calendar } from 'lucide-react';
import { useFetchAOPProjectDetail, type AOPProjectYear } from '@/src/features/playbooks/capex/aop/api/useFetchAOPProjectDetail';
import { useParams } from 'next/navigation';

interface ProjectYearsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string | null;
  projectName?: string;
}

// Extended type to match API response structure
interface ProjectYearResponse {
  fiscal_year: number;
  planned: number;
  actuals_till_date: number;
  estimate?: number;  // Optional field
  likely: number;
  balance: number;
  upload_unit: string;
  available_budget: number;
  allocated: number; // Budget allocated to approved proposals
  reserved: number;
  // Display fields (optional, backend formatted)
  planned_display?: string;
  actuals_till_date_display?: string;
  estimate_display?: string;
  likely_display?: string;
  available_budget_display?: string;
  reserved_display?: string;
  allocated_display?: string;
}

export function ProjectYearsDialog({
  open,
  onOpenChange,
  projectId,
  projectName,
}: ProjectYearsDialogProps) {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = params?.workspaceSlug as string | undefined;

  // Fetch project details with years
  const { data: projectDetail, isLoading } = useFetchAOPProjectDetail({
    projectId: projectId || '',
    playbookSlug,
    workspaceSlug,
    includeBudgetSummary: false,
    includeLinkedProposals: false,
    enabled: open && !!projectId,
  });

  // Type assertion to handle API response structure
  const years: ProjectYearResponse[] = (projectDetail?.years || []) as ProjectYearResponse[];

  const columns: LinearTableColumn<ProjectYearResponse>[] = [
    {
      key: 'fiscal_year',
      label: 'Fiscal Year',
      className: 'w-24',
      render: (year: ProjectYearResponse) => (
        <span className="text-sm font-medium text-foreground">
          {year.fiscal_year}
        </span>
      ),
    },
    {
      key: 'planned',
      label: 'Planned',
      className: 'w-32 text-right',
      render: (year: ProjectYearResponse) => (
        <span className="text-sm text-foreground">
          {year.planned_display || `₹${Number(year.planned || 0).toLocaleString('en-IN')}`}
        </span>
      ),
    },
    {
      key: 'actuals_till_date',
      label: 'Actuals Till Date',
      className: 'w-32 text-right',
      render: (year: ProjectYearResponse) => (
        <span className="text-sm text-foreground">
          {year.actuals_till_date_display || `₹${Number(year.actuals_till_date || 0).toLocaleString('en-IN')}`}
        </span>
      ),
    },
    {
      key: 'estimate',
      label: 'Estimate',
      className: 'w-32 text-right',
      render: (year: ProjectYearResponse) => (
        <span className="text-sm text-foreground">
          {year.estimate ? `₹${Number(year.estimate).toLocaleString('en-IN')}` : '—'}
        </span>
      ),
    },
    {
      key: 'likely',
      label: 'Likely',
      className: 'w-32 text-right',
      render: (year: ProjectYearResponse) => (
        <span className="text-sm text-foreground">
          {year.likely ? `₹${Number(year.likely).toLocaleString('en-IN')}` : '—'}
        </span>
      ),
    },
    {
      key: 'allocated',
      label: 'Allocated',
      className: 'w-32 text-right',
      render: (year: ProjectYearResponse) => (
        <span className="text-sm font-medium text-orange-600">
          {year.allocated_display || `₹${Number(year.allocated || 0).toLocaleString('en-IN')}`}
        </span>
      ),
    },
    {
      key: 'reserved',
      label: 'Reserved',
      className: 'w-32 text-right',
      render: (year: ProjectYearResponse) => (
        <span className="text-sm text-blue-600">
          {year.reserved_display || `₹${Number(year.reserved || 0).toLocaleString('en-IN')}`}
        </span>
      ),
    },
    {
      key: 'allocated',
      label: 'Allocated',
      className: 'w-32 text-right',
      render: (year: ProjectYearResponse) => (
        <span className="text-sm text-orange-600">
          {year.allocated_display || `₹${Number(year.allocated_amount || 0).toLocaleString('en-IN')}`}
        </span>
      ),
    },
    {
      key: 'available_budget',
      label: 'Available Budget',
      className: 'w-32 text-right',
      render: (year: ProjectYearResponse) => (
        <span className="text-sm font-medium text-green-600">
          {year.available_budget_display || `₹${Number(year.available_budget || 0).toLocaleString('en-IN')}`}
        </span>
      ),
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[80vh] flex flex-col">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            AOP Project Years
          </DialogTitle>
          <DialogDescription>
            {projectName ? `Year-wise allocations for: ${projectName}` : 'Year-wise budget allocations'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden pt-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-sm text-muted-foreground">Loading project years...</div>
            </div>
          ) : years.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-sm text-muted-foreground">No year allocations found for this project</div>
            </div>
          ) : (
            <div className="overflow-auto max-h-[60vh]">
              <LinearTable
                data={years}
                columns={columns}
                itemName="years"
                getItemId={(year) => year.fiscal_year.toString()}
              />
            </div>
          )}
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button variant="outline" className="h-9 text-sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


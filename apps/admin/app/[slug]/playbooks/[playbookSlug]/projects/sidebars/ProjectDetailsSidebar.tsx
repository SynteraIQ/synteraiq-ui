'use client';

import { useMemo } from 'react';
import { Badge, getStatusBadgeVariant, type SemanticStatus, MetricCard, Loading } from '@synteraiq/design-system';
import {
  Building2,
  TrendingUp,
  Clock,
  CheckCircle,
  Activity,
  MapPin,
  FileText,
  XCircle,
  Calendar,
  DollarSign
} from 'lucide-react';
import { useParams } from 'next/navigation';
import { useProjectIQ } from '@/src/features/playbooks/capex/providers/ProjectIQContext';
import { useFetchAOPProjectDetail } from '@/src/features/playbooks/capex/aop/api/useFetchAOPProjectDetail';
import { rupeesToLakhsForm } from '@/src/features/playbooks/capex/projects/utils/aopAmountLakhs';

interface RouteParams {
  slug?: string;
  playbookSlug?: string;
  /** Present only on OU/workspace-scoped playbook routes; omit for account-level CapEx */
  workspaceSlug?: string;
}

/**
 * Top-level `fiscal_year` is often unset when budget lives in `years[]`.
 * Prefer scalar FY, else all FYs from year rows, else `fiscal_years` strings from API.
 */
function formatProjectFiscalYearsDisplay(
  fiscalYear: number | null | undefined,
  years: { fiscal_year: number }[] | null | undefined,
  fiscalYearStrings: string[] | null | undefined
): string {
  if (fiscalYear != null && fiscalYear !== undefined && Number.isFinite(Number(fiscalYear))) {
    return `FY${fiscalYear}`;
  }
  const fromRows = years?.length
    ? [...new Set(years.map((y) => y.fiscal_year).filter((n) => n != null && Number.isFinite(Number(n))))]
        .sort((a, b) => a - b)
        .map((y) => `FY${y}`)
    : [];
  if (fromRows.length) {
    return fromRows.join(', ');
  }
  if (fiscalYearStrings?.length) {
    return fiscalYearStrings.map((s) => (String(s).toUpperCase().startsWith('FY') ? String(s) : `FY${s}`)).join(', ');
  }
  return '';
}

export function ProjectDetailsSidebar() {
  const { selectedProject } = useProjectIQ();
  const params = useParams() as RouteParams;
  const playbookSlug = params.playbookSlug || 'capex';
  const workspaceSlug = params.workspaceSlug;

  // Fetch full project details with budget summary (formatted display fields)
  const {
    data: projectDetail,
    isLoading: isLoadingDetail,
    isFetching: isFetchingDetail,
  } = useFetchAOPProjectDetail({
    projectId: selectedProject?.id || '',
    playbookSlug,
    workspaceSlug,
    includeBudgetSummary: true,
    includeLinkedProposals: false,
    enabled: !!selectedProject?.id
  });

  /** Prefer fresh detail API data for overlapping fields once loaded (list row can be stale briefly). */
  const fields = useMemo(() => {
    if (!selectedProject) return null;
    const detail =
      !isLoadingDetail && projectDetail && projectDetail.id === selectedProject.id
        ? projectDetail
        : null;
    const yearsSource =
      detail?.years && detail.years.length > 0 ? detail.years : selectedProject.years;
    const fiscalYearStrings =
      detail?.fiscal_years && detail.fiscal_years.length > 0
        ? detail.fiscal_years
        : selectedProject.fiscal_years;

    return {
      name: detail?.name ?? selectedProject.name,
      description: detail?.description ?? selectedProject.description,
      project_no: detail?.project_no ?? selectedProject.project_no,
      fiscal_year: detail?.fiscal_year ?? selectedProject.fiscal_year,
      fiscal_year_display: formatProjectFiscalYearsDisplay(
        detail?.fiscal_year ?? selectedProject.fiscal_year,
        yearsSource,
        fiscalYearStrings
      ),
      department_name: detail?.department_name ?? selectedProject.department_name,
      type: detail?.type ?? selectedProject.type,
      nature: detail?.nature ?? selectedProject.nature,
      priority: detail?.priority ?? selectedProject.priority,
      category: detail?.category ?? selectedProject.category,
      location: detail?.location ?? selectedProject.location,
      io_wbs_issued: detail?.io_wbs_issued ?? selectedProject.io_wbs_issued,
      wbs_number: detail?.wbs_number ?? selectedProject.wbs_number,
      covered_in_mytp: detail?.covered_in_mytp ?? selectedProject.covered_in_mytp,
      currency: detail?.currency ?? selectedProject.currency,
      project_cost: detail?.project_cost ?? selectedProject.project_cost,
      project_cost_display:
        detail?.project_cost_display ?? selectedProject.project_cost_display,
    };
  }, [selectedProject, projectDetail, isLoadingDetail]);

  if (!selectedProject) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select a project from the list to view details</p>
      </div>
    );
  }


  // Use backend semantic status with fallback (list row carries semantic + label)
  const semantic: SemanticStatus = selectedProject.status_semantic || 'neutral';
  const statusLabel =
    selectedProject.status_label ||
    projectDetail?.status ||
    selectedProject.status ||
    'Unknown';

  // When selectedProject is set, useMemo always returns the merged field object
  const displayFields = fields!;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-2 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-sm font-semibold text-foreground">Project Details</h1>
          <Badge variant={getStatusBadgeVariant(semantic)} className="text-xs">
            {statusLabel}
          </Badge>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 py-3 space-y-3">

          {/* Project Name and Description */}
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-foreground">
              {displayFields.name}
            </h2>
            
            {displayFields.description && (
              <p className="text-xs text-muted-foreground leading-snug">
                {displayFields.description}
              </p>
            )}
          </div>

          {/* Project Details Grid - ALL EXCEL FIELDS */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-muted/30 rounded-lg p-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Project No</p>
              <p className="text-xs font-medium">{displayFields.project_no || '-'}</p>
            </div>
            
            <div className="bg-muted/30 rounded-lg p-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Fiscal Year</p>
              <p className="text-xs font-medium">{displayFields.fiscal_year_display || '-'}</p>
            </div>
            
            <div className="bg-muted/30 rounded-lg p-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Department</p>
              <p className="text-xs font-medium">{displayFields.department_name || '-'}</p>
            </div>
            
            <div className="bg-muted/30 rounded-lg p-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Type</p>
              <p className="text-xs font-medium">{displayFields.type || '-'}</p>
            </div>

            <div className="bg-muted/30 rounded-lg p-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Nature</p>
              <p className="text-xs font-medium">{displayFields.nature || '-'}</p>
            </div>
            
            <div className="bg-muted/30 rounded-lg p-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Priority</p>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                {displayFields.priority || 'Medium'}
              </Badge>
            </div>

            {displayFields.category && (
              <div className="bg-muted/30 rounded-lg p-2 col-span-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Category</p>
                <p className="text-xs font-medium">{displayFields.category}</p>
              </div>
            )}
            
            {displayFields.location && (
              <div className="bg-muted/30 rounded-lg p-2 col-span-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5 flex items-center gap-1">
                  <MapPin className="h-2.5 w-2.5" />
                  Location
                </p>
                <p className="text-xs font-medium">{displayFields.location}</p>
              </div>
            )}
          </div>

          {/* WBS Information */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-foreground tracking-wider uppercase flex items-center gap-1.5">
              <FileText className="h-3 w-3" />
              WBS Information
            </h2>
            
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-muted/30 rounded-lg p-2 col-span-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">IO/WBS Issued</p>
                <div className="flex items-center gap-1.5">
                  {displayFields.io_wbs_issued ? (
                    <>
                      <CheckCircle className="h-3 w-3 text-green-600" />
                      <p className="text-xs font-medium">Yes</p>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3 text-gray-400" />
                      <p className="text-xs font-medium text-muted-foreground">No</p>
                    </>
                  )}
                </div>
              </div>

              {displayFields.wbs_number && (
                <div className="bg-muted/30 rounded-lg p-2 col-span-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">WBS Number</p>
                  <p className="text-xs font-medium">{displayFields.wbs_number}</p>
                </div>
              )}
            </div>
          </div>

          {/* Planning Information */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-foreground tracking-wider uppercase flex items-center gap-1.5">
              <Calendar className="h-3 w-3" />
              Planning
            </h2>
            
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-muted/30 rounded-lg p-2 col-span-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Covered in MYTP</p>
                <div className="flex items-center gap-1.5">
                  {displayFields.covered_in_mytp ? (
                    <>
                      <CheckCircle className="h-3 w-3 text-green-600" />
                      <p className="text-xs font-medium">Yes</p>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3 text-gray-400" />
                      <p className="text-xs font-medium text-muted-foreground">No</p>
                    </>
                  )}
                </div>
              </div>

              {displayFields.currency && (
                <div className="bg-muted/30 rounded-lg p-2 col-span-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5 flex items-center gap-1">
                    <DollarSign className="h-2.5 w-2.5" />
                    Currency
                  </p>
                  <p className="text-xs font-medium">{displayFields.currency}</p>
                </div>
              )}
            </div>
          </div>

          {/* Budget Information */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-foreground tracking-wider uppercase">Budget</h2>
            
            {(displayFields.project_cost_display ||
              (displayFields.project_cost != null &&
                Number.isFinite(Number(displayFields.project_cost)))) && (
              <div className="bg-muted/30 rounded-lg p-2 col-span-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5 flex items-center gap-1">
                  <DollarSign className="h-2.5 w-2.5" />
                  Project Cost
                </p>
                <p className="text-xs font-medium">
                  {displayFields.project_cost_display ??
                    (() => {
                      const lakhs = rupeesToLakhsForm(Number(displayFields.project_cost));
                      return lakhs != null
                        ? `${lakhs.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} L`
                        : '—';
                    })()}
                </p>
              </div>
            )}
            
            {isLoadingDetail ? (
              <div className="flex items-center justify-center py-8">
                <Loading size="sm" />
              </div>
            ) : projectDetail?.budget_summary ? (
              // ✅ Use backend pre-formatted display fields (with 2 decimal precision)
              <div className={`relative grid grid-cols-2 gap-2 ${isFetchingDetail ? 'opacity-60' : ''}`}>
                {isFetchingDetail && (
                  <div className="absolute right-0 top-0 z-10 flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Loading size="sm" />
                  </div>
                )}
                <MetricCard
                  title="Total Budget"
                  value={projectDetail.budget_summary.total_budget_display}
                  icon={TrendingUp}
                  color="info"
                  className="col-span-2 md:col-span-1"
                />
                
                <MetricCard
                  title="Approved"
                  value={projectDetail.budget_summary.approved_budget_display}
                  icon={CheckCircle}
                  color="success"
                  className="col-span-2 md:col-span-1"
                />

                <MetricCard
                  title="Pending"
                  value={projectDetail.budget_summary.pending_budget_display}
                  icon={Clock}
                  color="warning"
                  className="col-span-2 md:col-span-1"
                />

                <MetricCard
                  title="Available"
                  value={projectDetail.budget_summary.available_budget_display}
                  icon={Activity}
                  color="default"
                  className="col-span-2 md:col-span-1"
                />
              </div>
            ) : (
              // Fallback if budget summary not available
              <div className="text-sm text-muted-foreground text-center py-4">
                Budget information not available
              </div>
            )}
          </div>

          {/* Metadata */}
          {(selectedProject.created_at || selectedProject.updated_at) && (
            <div className="pt-2 border-t">
              <div className="grid grid-cols-2 gap-x-4">
                <div>
                  <p className="text-[10px] text-muted-foreground">Created</p>
                  <p className="text-[10px]">{selectedProject.created_at_display || '-'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Updated</p>
                  <p className="text-[10px]">{selectedProject.updated_at_display || '-'}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
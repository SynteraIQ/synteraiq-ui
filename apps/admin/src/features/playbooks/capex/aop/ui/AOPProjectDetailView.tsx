/**
 * AOPProjectDetailView Component
 * 
 * Complete AOP project detail display showing ALL fields from Excel upload
 * Includes: Basic info, Classification, WBS, Planning, Budget Summary, Year Allocations, Linked Proposals
 */

import { Card, CardHeader, CardTitle, CardContent, Badge, Loading } from '@synteraiq/design-system';
import { CheckCircle, XCircle, Calendar, MapPin, Building2, FileText } from 'lucide-react';
import { useFetchAOPProjectDetail } from '../api/useFetchAOPProjectDetail';
import { BudgetSummaryCard } from './BudgetSummaryCard';
import { LinkedProposalsList } from './LinkedProposalsList';
import { BudgetIndicator } from './BudgetIndicator';

interface AOPProjectDetailViewProps {
  projectId: string;
  playbookSlug?: string;
  workspaceSlug?: string;
}

export const AOPProjectDetailView = ({ projectId, playbookSlug = 'capex', workspaceSlug }: AOPProjectDetailViewProps) => {
  const { data: project, isLoading, error } = useFetchAOPProjectDetail({
    projectId,
    playbookSlug,
    workspaceSlug,
    includeBudgetSummary: true,
    includeLinkedProposals: true
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loading />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-destructive">Failed to load project details</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold">{project.name}</h1>
        <div className="flex items-center gap-4 mt-2 flex-wrap">
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <FileText className="h-4 w-4" />
            {project.project_no}
          </p>
          {project.status && (
            <Badge variant="outline">{project.status_label ?? project.status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</Badge>
          )}
          {project.budget_type && (
            <Badge variant={(project.budget_type || 'budgeted').toLowerCase() === 'unbudgeted' ? 'outline' : 'secondary'}>
              {project.budget_type === 'unbudgeted' ? 'Unbudgeted' : 'Budgeted'}
            </Badge>
          )}
        </div>
      </div>

      {/* Grid of Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <InfoRow label="Project No" value={project.project_no} />
            <InfoRow label="Project Name" value={project.name} />
            {project.description && (
              <InfoRow label="Description" value={project.description} multiline />
            )}
            <InfoRow label="Department" value={project.department_id || '-'} />
            <InfoRow label="Budget type" value={project.budget_type === 'unbudgeted' ? 'Unbudgeted' : 'Budgeted'} badge />
            <InfoRow label="Fiscal Year" value={project.fiscal_year} />
          </CardContent>
        </Card>

        {/* Classification */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Classification</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <InfoRow label="Type" value={project.type} badge />
            <InfoRow label="Nature" value={project.nature} badge />
            <InfoRow label="Priority" value={project.priority} badge variant={getPriorityVariant(project.priority || 'Medium')} />
            {project.category && (
              <InfoRow label="Category" value={project.category} />
            )}
            {project.location && (
              <InfoRow label="Location" value={project.location} icon={MapPin} />
            )}
          </CardContent>
        </Card>

        {/* WBS Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">WBS Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <InfoRow 
              label="IO/WBS Issued" 
              value={project.io_wbs_issued ? 'Yes' : 'No'}
              icon={project.io_wbs_issued ? CheckCircle : XCircle}
              iconColor={project.io_wbs_issued ? 'text-green-600' : 'text-gray-400'}
            />
            {project.wbs_number && (
              <InfoRow label="WBS Number" value={project.wbs_number} />
            )}
          </CardContent>
        </Card>

        {/* Planning Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Planning
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <InfoRow 
              label="Covered in MYTP" 
              value={project.covered_in_mytp ? 'Yes' : 'No'}
              icon={project.covered_in_mytp ? CheckCircle : XCircle}
              iconColor={project.covered_in_mytp ? 'text-green-600' : 'text-gray-400'}
            />
            <InfoRow label="Status" value={project.status} badge />
            <InfoRow label="Currency" value={project.currency} />
          </CardContent>
        </Card>
      </div>

      {/* Budget Summary - Full Width */}
      {project.budget_summary && (
        <BudgetSummaryCard
          totalBudget={project.budget_summary.total_budget}
          approvedBudget={project.budget_summary.approved_budget}
          pendingBudget={project.budget_summary.pending_budget}
          availableBudget={project.budget_summary.available_budget}
          totalBudgetDisplay={project.budget_summary.total_budget_display}
          approvedBudgetDisplay={project.budget_summary.approved_budget_display}
          pendingBudgetDisplay={project.budget_summary.pending_budget_display}
          availableBudgetDisplay={project.budget_summary.available_budget_display}
        />
      )}

      {/* Year Allocations Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Year-wise Budget Allocations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b">
                <tr className="text-left">
                  <th className="pb-2 font-medium text-muted-foreground">Year</th>
                  <th className="pb-2 font-medium text-muted-foreground text-right">Planned</th>
                  <th className="pb-2 font-medium text-muted-foreground text-right">Actuals</th>
                  <th className="pb-2 font-medium text-muted-foreground text-right">Likely</th>
                  <th className="pb-2 font-medium text-muted-foreground text-right">Approved</th>
                  <th className="pb-2 font-medium text-muted-foreground text-right">Available</th>
                </tr>
              </thead>
              <tbody>
                {project.years.map((year) => (
                  <tr key={year.fiscal_year} className="border-b last:border-0">
                    <td className="py-3 font-medium">FY {year.fiscal_year}</td>
                    <td className="py-3 text-right">{year.planned_display}</td>
                    <td className="py-3 text-right">{year.actuals_till_date_display}</td>
                    <td className="py-3 text-right">{year.likely_display}</td>
                    <td className="py-3 text-right">{year.approved_display}</td>
                    <td className="py-3 text-right">
                      <span className="font-semibold text-green-600">
                        {year.available_budget_display}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Linked Proposals */}
      {project.linked_proposals && project.linked_proposals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Linked Proposals ({project.linked_proposals_count || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <LinkedProposalsList
              proposals={project.linked_proposals}
              isLoading={isLoading}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Helper Components

interface InfoRowProps {
  label: string;
  value: any;
  badge?: boolean;
  variant?: 'default' | 'secondary' | 'outline' | 'destructive';
  multiline?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
  iconColor?: string;
}

const InfoRow = ({ 
  label, 
  value, 
  badge = false, 
  variant = 'outline',
  multiline = false,
  icon: Icon,
  iconColor = 'text-muted-foreground'
}: InfoRowProps) => {
  if (!value && value !== 0 && value !== false) {
    return null;
  }

  return (
    <div className={`flex ${multiline ? 'flex-col' : 'justify-between items-center'} gap-2`}>
      <span className="text-sm text-muted-foreground flex items-center gap-2">
        {Icon && <Icon className={`h-3.5 w-3.5 ${iconColor}`} />}
        {label}
      </span>
      {badge ? (
        <Badge variant={variant} className="text-xs">
          {String(value)}
        </Badge>
      ) : (
        <span className={`text-sm font-medium ${multiline ? 'mt-1' : ''}`}>
          {String(value)}
        </span>
      )}
    </div>
  );
};

const getPriorityVariant = (priority: string): 'default' | 'destructive' | 'outline' => {
  const p = priority?.toLowerCase();
  if (p === 'critical' || p === 'high') return 'destructive';
  if (p === 'medium') return 'default';
  return 'outline';
};


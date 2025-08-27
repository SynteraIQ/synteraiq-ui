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
import { useProjectIQ } from '../ProjectIQContext';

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
          <StatusBadge
            status={selectedProject.status as any}
          />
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
                  <p className="text-xs text-muted-foreground">Fiscal Year</p>
                  <p className="text-sm font-medium">
                    {(selectedProject as any).fiscal_year ? `FY ${(selectedProject as any).fiscal_year}` : '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Financial Summary */}
          {selectedProject.years && selectedProject.years.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">FINANCIAL</h2>
              
              {/* Calculate totals */}
              {(() => {
                const totals = selectedProject.years.reduce((acc, year) => ({
                  planned: acc.planned + (year.planned || 0),
                  approved: acc.approved + (year.approved || 0),
                  actuals: acc.actuals + (year.actuals || 0),
                  likely: acc.likely + (year.likely || 0)
                }), { planned: 0, approved: 0, actuals: 0, likely: 0 });

                return (
                  <>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Total Planned</p>
                        <p className="text-sm font-semibold">
                          ₹{formatCurrencyDisplay(totals.planned)}L
                        </p>
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Total Approved</p>
                        <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                          ₹{formatCurrencyDisplay(totals.approved)}L
                        </p>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Total Actuals</p>
                        <p className="text-sm font-semibold">
                          ₹{formatCurrencyDisplay(totals.actuals)}L
                        </p>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Total Likely</p>
                        <p className="text-sm font-semibold">
                          ₹{formatCurrencyDisplay(totals.likely)}L
                        </p>
                      </div>
                    </div>

                    {/* Utilization Progress */}
                    {totals.approved > 0 && (
                      <div className="pt-4 border-t">
                        <div className="flex justify-between text-xs mb-2">
                          <span className="text-muted-foreground">Budget Utilization</span>
                          <span>{Math.round((totals.actuals / totals.approved) * 100)}%</span>
                        </div>
                        <div className="w-full bg-muted/50 rounded-full h-1.5">
                          <div 
                            className="bg-primary h-1.5 rounded-full transition-all"
                            style={{ 
                              width: `${Math.min(100, (totals.actuals / totals.approved) * 100)}%` 
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}

          {/* Year-wise Breakdown */}
          {selectedProject.years && selectedProject.years.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">YEARLY BREAKDOWN</h2>
              
              <div className="space-y-4">
                {selectedProject.years.map((year) => (
                  <div key={year.fiscal_year} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">FY {year.fiscal_year}</p>
                      <Badge variant="outline" className="text-xs">
                        {(year as any).status || 'Active'}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Planned</p>
                        <p className="text-sm font-medium">
                          ₹{formatCurrencyDisplay(year.planned)}L
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Approved</p>
                        <p className="text-sm font-medium text-green-600 dark:text-green-400">
                          ₹{formatCurrencyDisplay(year.approved)}L
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Actuals</p>
                        <p className="text-sm font-medium">
                          ₹{formatCurrencyDisplay(year.actuals)}L
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Likely</p>
                        <p className="text-sm font-medium">
                          ₹{formatCurrencyDisplay(year.likely)}L
                        </p>
                      </div>
                    </div>

                    {/* Year progress bar */}
                    {year.approved > 0 && year.actuals !== undefined && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Spent</span>
                          <span className={cn(
                            "font-medium",
                            (year.actuals / year.approved) > 0.9 ? "text-destructive" :
                            (year.actuals / year.approved) > 0.7 ? "text-warning" :
                            "text-green-600 dark:text-green-400"
                          )}>
                            {Math.round((year.actuals / year.approved) * 100)}%
                          </span>
                        </div>
                        <div className="w-full bg-muted/50 rounded-full h-1">
                          <div 
                            className={cn(
                              "h-1 rounded-full transition-all",
                              (year.actuals / year.approved) > 0.9 ? "bg-destructive" :
                              (year.actuals / year.approved) > 0.7 ? "bg-warning" :
                              "bg-green-600 dark:bg-green-400"
                            )}
                            style={{ 
                              width: `${Math.min(100, (year.actuals / year.approved) * 100)}%` 
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cost Breakdown if available */}
          {(selectedProject as any).cost_breakdown && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">COST BREAKDOWN</h2>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">CAPEX</p>
                  <p className="text-sm font-semibold">
                    ₹{formatCurrencyDisplay((selectedProject as any).total_capex)}L
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">OPEX</p>
                  <p className="text-sm font-semibold">
                    ₹{formatCurrencyDisplay((selectedProject as any).total_opex)}L
                  </p>
                </div>
              </div>

              {/* Cost Split Visual */}
              {(selectedProject as any).total_capex && (selectedProject as any).total_opex && (
                <div className="pt-4">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-muted-foreground">Split</span>
                    <span>
                      {Math.round((parseFloat(String((selectedProject as any).total_capex)) / (parseFloat(String((selectedProject as any).total_capex)) + parseFloat(String((selectedProject as any).total_opex)))) * 100)}% CAPEX / 
                      {Math.round((parseFloat(String((selectedProject as any).total_opex)) / (parseFloat(String((selectedProject as any).total_capex)) + parseFloat(String((selectedProject as any).total_opex)))) * 100)}% OPEX
                    </span>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-2 overflow-hidden flex">
                    <div 
                      className="bg-blue-500 h-2"
                      style={{ 
                        width: `${(parseFloat(String((selectedProject as any).total_capex)) / (parseFloat(String((selectedProject as any).total_capex)) + parseFloat(String((selectedProject as any).total_opex)))) * 100}%` 
                      }}
                    />
                    <div className="bg-orange-500 h-2 flex-1" />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-blue-500">CAPEX</span>
                    <span className="text-xs text-orange-500">OPEX</span>
                  </div>
                </div>
              )}
            </div>
          )}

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
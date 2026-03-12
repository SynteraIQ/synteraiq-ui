'use client';

import { cn, linearTokens } from '@synteraiq/design-system';
import { FileText } from 'lucide-react';
import { useAopIQ } from '@/src/features/playbooks/capex/providers/AopIQContext';

export function AopInsightsSidebar() {
  const { uploadHistory, paginatedUploads, selectedUpload, totalCount } = useAopIQ();

  // Ensure paginatedUploads is always an array
  const safeUploads = Array.isArray(paginatedUploads) ? paginatedUploads : [];

  // Calculate insights from current page results (dynamic with search)
  const totalUploadsOnPage = safeUploads.length;
  const successfulUploads = safeUploads.filter(u => {
    const semantic = u.status_semantic || u.statusSemantic;
    return semantic === 'success' || u.status === 'SUCCESS' || u.status === 'success' || u.status === 'active';
  }).length;
  const failedUploads = safeUploads.filter(u => {
    const semantic = u.status_semantic || u.statusSemantic;
    return semantic === 'error' || u.status === 'FAILED' || u.status === 'failed';
  }).length;
  const successRate = totalUploadsOnPage > 0 ? Math.round((successfulUploads / totalUploadsOnPage) * 100) : 0;
  const recentUploads = safeUploads.slice(0, 3);

  // Total count from backend (includes all search results across pages)
  const totalUploads = totalCount || 0;

  // Total budget calculation removed - it was misleading as it only showed budget from current page
  // If budget insights are needed, they should come from a dedicated backend endpoint
  // that calculates actual AOP project totals, not upload metadata

  return (
    <div className={linearTokens.sidebar.container}>
      {/* Upload Stats - read-only counts, no upload action in sidebar */}
      <div className="space-y-2">
        {/* Total - use FileText to indicate "count/list", not an upload action */}
        <div className={cn(linearTokens.sidebar.metricCard.base, 'cursor-default')}>
          <div className={linearTokens.sidebar.metricCard.header}>
            <span className={linearTokens.sidebar.metricCard.label}>Total Uploads</span>
            <FileText className={linearTokens.sidebar.metricCard.icon} aria-hidden />
          </div>
          <p className={linearTokens.sidebar.metricCard.value}>{totalUploads}</p>
        </div>

        {/* Success & Failed in 2-col grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className={linearTokens.sidebar.metricCard.base}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Success</span>
            </div>
            <p className="text-xl font-semibold text-foreground">{successfulUploads}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{successRate}%</p>
          </div>
          
          {failedUploads > 0 && (
            <div className={linearTokens.sidebar.metricCard.base}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Failed</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{failedUploads}</p>
            </div>
          )}
        </div>
      </div>

      
      {/* Recent Activity */}
      {recentUploads.length > 0 && (
        <>
          <div className={linearTokens.sidebar.section.divider} />
          <div>
            <h3 className={linearTokens.sidebar.section.header}>Recent Uploads</h3>
            <div className="space-y-1.5">
              {recentUploads.map((upload, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 p-2 rounded hover:bg-muted/50 transition-colors"
                >
                  <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {upload.filename || upload.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {upload.project_count || upload.projectCount || 0} projects
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
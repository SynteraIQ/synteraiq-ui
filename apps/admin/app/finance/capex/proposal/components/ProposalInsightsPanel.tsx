'use client';

import React, { useState } from 'react';
import { 
  Card, 
  Button, 
  Input
} from '@synteraiq/design-system';
import { 
  TrendingUp, 
  Clock,
  Sparkles,
  ChevronRight,
  BarChart3,
  CheckCircle,
  XCircle,
  PauseCircle,
  FileStack
} from 'lucide-react';
import { useCapexSimilar } from '@/shared/fetch/capex/useCapexSimilar';
import { useCapexMetrics } from '@/shared/fetch/capex/useCapexMetrics';

type Props = { snapshot: any; sessionId: string };

export function ProposalInsightsPanel({ snapshot, sessionId }: Props) {
  return (
    <div className="space-y-4">
      <MetricsDashboard />
      <SimilarProposalsCard sessionId={sessionId} />
      {/* <AIAnalyticsCard snapshot={snapshot} /> - Can be enabled when needed */}
    </div>
  );
}

function MetricsDashboard() {
  const { data, isLoading } = useCapexMetrics();
  
  // Transform API data to display format
  const metrics = data ? {
    total: { value: data.total, change: `+${data.monthlyChange.total}%`, period: 'vs last month' },
    pending: { value: data.pending, change: `+${data.monthlyChange.pending}`, period: 'new this week' },
    approved: { value: data.approved, change: `${data.approvalRate}%`, period: 'approval rate' },
    rejected: { value: data.rejected, change: `${data.monthlyChange.rejected}%`, period: 'vs last month' },
    onHold: { value: data.onHold, change: data.onHold.toString(), period: 'awaiting info' }
  } : {
    total: { value: 0, change: '—', period: '' },
    pending: { value: 0, change: '—', period: '' },
    approved: { value: 0, change: '—', period: '' },
    rejected: { value: 0, change: '—', period: '' },
    onHold: { value: 0, change: '—', period: '' }
  };

  return (
    <Card className="overflow-hidden border-0 shadow-sm">
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20 p-3">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1 bg-white dark:bg-gray-900 rounded shadow-sm">
            <BarChart3 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="font-semibold text-sm">Metrics Overview</div>
        </div>
        
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-pulse text-xs text-muted-foreground">Loading metrics...</div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              {/* Total Proposals */}
              <div className="bg-white dark:bg-gray-900 rounded-lg p-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <FileStack className="h-3.5 w-3.5 text-gray-500" />
                    <div className="text-lg font-bold">{metrics.total.value}</div>
                  </div>
                  <span className="text-xs text-green-600">{metrics.total.change}</span>
                </div>
                <div className="text-xs text-muted-foreground">Total</div>
              </div>

              {/* Pending */}
              <div className="bg-white dark:bg-gray-900 rounded-lg p-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-yellow-500" />
                    <div className="text-lg font-bold text-yellow-600">{metrics.pending.value}</div>
                  </div>
                  <span className="text-xs text-blue-600">{metrics.pending.change}</span>
                </div>
                <div className="text-xs text-muted-foreground">Pending</div>
              </div>

              {/* Approved */}
              <div className="bg-white dark:bg-gray-900 rounded-lg p-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                    <div className="text-lg font-bold text-green-600">{metrics.approved.value}</div>
                  </div>
                  <span className="text-xs text-green-600">{metrics.approved.change}</span>
                </div>
                <div className="text-xs text-muted-foreground">Approved</div>
              </div>

              {/* Rejected & On Hold combined */}
              <div className="bg-white dark:bg-gray-900 rounded-lg p-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="flex -space-x-1">
                      <XCircle className="h-3.5 w-3.5 text-red-500" />
                      <PauseCircle className="h-3.5 w-3.5 text-orange-500" />
                    </div>
                    <div className="text-lg font-bold">{metrics.rejected.value + metrics.onHold.value}</div>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">Rejected/Hold</div>
              </div>
            </div>

            {/* Compact Success Rate */}
            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-500 to-green-600" style={{ width: `${data?.approvalRate || 0}%` }} />
              </div>
              <span className="text-xs font-medium">{data?.approvalRate || 0}% success</span>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}


function AIAnalyticsCard({ snapshot }: { snapshot: any }) {
  const available = snapshot?.budget_available ?? null;
  const requested = snapshot?.budget_requested ?? null;
  const delta = available != null && requested != null ? available - requested : null;
  const pct = available && requested ? Math.round((requested / available) * 100) : null;

  return (
    <Card className="p-4 bg-card text-card-foreground">
      <div className="flex items-center gap-2 mb-2">
        <TrendingUp className="h-5 w-5 text-foreground" />
        <div className="font-medium">Insights</div>
      </div>
      <div className="text-sm text-muted-foreground mb-3">
        Financial snapshot of your current draft.
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <Metric label="Available" value={money(available)} />
        <Metric label="Requested" value={money(requested)} />
        <Metric label="Delta" value={delta != null ? money(delta) : '—'} />
        <Metric label="Utilization" value={pct != null ? `${pct}%` : '—'} />
      </div>
    </Card>
  );
}




function SimilarProposalsCard({ sessionId }: { sessionId: string }) {
  const { data, isLoading, isError } = useCapexSimilar(sessionId, 5);
  const [showAll, setShowAll] = useState(false);
  
  // Show only 3 items unless "View more" is clicked
  const displayData = showAll ? data : data?.slice(0, 3);

  return (
    <Card className="overflow-hidden border-0 shadow-sm">
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
              <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="font-semibold text-sm">AI Suggestions</div>
          </div>
          {data && data.length > 3 && (
            <span className="text-xs text-muted-foreground">
              {data.length} matches
            </span>
          )}
        </div>

        {isLoading && (
          <div className="flex items-center gap-2 p-3 bg-white/50 dark:bg-gray-900/50 rounded-lg">
            <div className="animate-pulse h-2 w-2 bg-purple-600 rounded-full" />
            <span className="text-xs text-muted-foreground">Finding similar proposals...</span>
          </div>
        )}
        
        {isError && (
          <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg">
            <span className="text-xs text-red-600 dark:text-red-400">Unable to load suggestions</span>
          </div>
        )}

        <div className="space-y-2">
          {displayData?.map((p) => (
            <div key={p.id} className="p-3 bg-white dark:bg-gray-900 rounded-lg hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-2">
                <div className="font-medium text-sm">{p.title}</div>
                {typeof p.similarity_score === 'number' && (
                  <span className="text-xs px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full font-medium">
                    {Math.round(p.similarity_score * 100)}% match
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="font-medium">{money(p.amount)}</span>
                <span className={`px-2 py-0.5 rounded-full ${
                  p.outcome === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                  p.outcome === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                  'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                }`}>
                  {p.outcome}
                </span>
              </div>
              <button className="mt-2 text-xs text-primary hover:underline font-medium flex items-center gap-1">
                View details
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          ))}

          {!isLoading && !isError && (!data || data.length === 0) && (
            <div className="p-3 bg-white/50 dark:bg-gray-900/50 rounded-lg">
              <span className="text-xs text-muted-foreground">No similar proposals found yet</span>
            </div>
          )}
        </div>

        {/* View more/less button */}
        {data && data.length > 3 && (
          <button 
            onClick={() => setShowAll(!showAll)}
            className="w-full mt-3 py-2 text-xs font-medium text-purple-600 hover:bg-white/50 dark:hover:bg-gray-900/50 rounded-lg transition-colors flex items-center justify-center gap-1"
          >
            {showAll ? 'Show less' : `View ${data.length - 3} more`}
            <ChevronRight className={`h-3 w-3 transition-transform ${showAll ? 'rotate-90' : ''}`} />
          </button>
        )}
      </div>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-sm font-medium mt-1">{value}</div>
    </div>
  );
}

function money(n: number | null) {
  if (n == null || Number.isNaN(n)) return '—';
  try { 
    // Convert to lakhs if >= 100000
    if (n >= 100000) {
      const lakhs = n / 100000;
      return `₹${lakhs.toFixed(1)}L`;
    }
    return `₹${Math.round(n).toLocaleString('en-IN')}`; 
  } catch { 
    return `₹${n}`; 
  }
}

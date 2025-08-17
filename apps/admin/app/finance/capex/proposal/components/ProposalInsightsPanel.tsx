'use client';

import React from 'react';
import { Card, Button, Input } from '@synteraiq/design-system';
import { TrendingUp, History, Lightbulb, Clock, FileText } from 'lucide-react';
import { useCapexSimilar } from '@/shared/fetch/capex/useCapexSimilar';
import { useCapexHistory } from '@/shared/fetch/capex/useCapexHistory';

type Props = { snapshot: any; sessionId: string };

export function ProposalInsightsPanel({ snapshot, sessionId }: Props) {
  return (
    <div className="space-y-4">
      <RecentProposalsCard />
      {/* <AIAnalyticsCard snapshot={snapshot} /> - Hidden for now */}
      <SimilarProposalsCard sessionId={sessionId} />
      <AIHistoryCard sessionId={sessionId} />
    </div>
  );
}

function RecentProposalsCard() {
  // Mock recent proposals - in production, this would fetch from API
  const recentProposals = [
    { id: 'CAP-2025-001', title: 'Server Infrastructure', status: 'approved', amount: '₹50L', date: '2d ago' },
    { id: 'CAP-2025-002', title: 'Security Equipment', status: 'pending', amount: '₹25L', date: '5d ago' },
    { id: 'CAP-2024-098', title: 'Office Renovation', status: 'draft', amount: '₹15L', date: '1w ago' },
  ];

  return (
    <Card className="p-4 bg-card text-card-foreground">
      <div className="flex items-center gap-2 mb-3">
        <Clock className="h-4 w-4 text-muted-foreground" />
        <div className="font-medium text-sm">Your Recent Proposals</div>
      </div>
      <div className="space-y-2">
        {recentProposals.map((p) => (
          <button
            key={p.id}
            className="w-full text-left p-2 rounded-md hover:bg-muted/50 transition-colors group"
            onClick={() => console.log('Open proposal', p.id)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <FileText className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs font-medium group-hover:text-primary transition-colors">{p.title}</span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                    p.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' :
                    p.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400' :
                    'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400'
                  }`}>
                    {p.status}
                  </span>
                  <span className="text-xs text-muted-foreground">{p.amount}</span>
                </div>
              </div>
              <span className="text-xs text-muted-foreground">{p.date}</span>
            </div>
          </button>
        ))}
      </div>
      <button className="w-full mt-2 text-xs text-primary hover:underline">
        View all proposals →
      </button>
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



function AIHistoryCard({ sessionId }: { sessionId: string }) {
  const { data, isLoading, isError } = useCapexHistory(sessionId);

  return (
    <Card className="p-4 bg-card text-card-foreground">
      <div className="flex items-center gap-2 mb-2">
        <History className="h-5 w-5 text-foreground" />
        <div className="font-medium">AI History</div>
      </div>

      <div className="mb-3">
        <Input placeholder="Search in conversation…" />
      </div>

      {isLoading && <div className="text-sm text-muted-foreground">Loading…</div>}
      {isError && <div className="text-sm text-destructive">Failed to load history.</div>}

      <div className="space-y-2">
        {data?.slice(-10).map((t, idx) => (
          <div key={t.id ?? idx} className="rounded-lg border border-border p-2 text-sm">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs text-muted-foreground uppercase">{t.role}</span>
              <span className="text-xs text-muted-foreground">
                {t.ts ? new Date(t.ts).toLocaleTimeString() : ''}
              </span>
            </div>
            <div className="text-sm">{t.content}</div>
          </div>
        ))}

        {!isLoading && !isError && (!data || data.length === 0) && (
          <div className="text-sm text-muted-foreground">No history yet.</div>
        )}
      </div>
    </Card>
  );
}

function SimilarProposalsCard({ sessionId }: { sessionId: string }) {
  const { data, isLoading, isError } = useCapexSimilar(sessionId, 5);

  return (
    <Card className="p-4 bg-card text-card-foreground">
      <div className="flex items-center gap-2 mb-2">
        <Lightbulb className="h-5 w-5 text-foreground" />
        <div className="font-medium">Similar Proposals</div>
      </div>

      {isLoading && <div className="text-sm text-muted-foreground">Finding similar proposals…</div>}
      {isError && <div className="text-sm text-destructive">Failed to load similar proposals.</div>}

      <div className="space-y-2">
        {data?.map((p) => (
          <div key={p.id} className="rounded-lg border border-border p-3">
            <div className="font-medium">{p.title}</div>
            <div className="text-xs text-muted-foreground mt-1">
              Amount: {money(p.amount)} • {p.outcome}
              {typeof p.similarity_score === 'number' && <> • Match: {Math.round(p.similarity_score * 100)}%</>}
            </div>
            <div className="mt-2">
              <Button variant="outline" size="sm">Open</Button>
            </div>
          </div>
        ))}

        {!isLoading && !isError && (!data || data.length === 0) && (
          <div className="text-sm text-muted-foreground">No similar proposals found.</div>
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
  try { return `$${Math.round(n).toLocaleString()}`; } catch { return `$${n}`; }
}

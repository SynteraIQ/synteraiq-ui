'use client';

import React from 'react';
import { Card, Button, Input } from '@synteraiq/design-system';
import { TrendingUp, History, Lightbulb } from 'lucide-react';
import { useCapexSimilar } from '@/shared/fetch/capex/useCapexSimilar';
import { useCapexHistory } from '@/shared/fetch/capex/useCapexHistory';

type Props = { snapshot: any; sessionId: string };

export function ProposalInsightsPanel({ snapshot, sessionId }: Props) {
  return (
    <div className="space-y-4">
      <AIAnalyticsCard snapshot={snapshot} />
      <SimilarProposalsCard sessionId={sessionId} />
      <AIHistoryCard sessionId={sessionId} />
    </div>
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

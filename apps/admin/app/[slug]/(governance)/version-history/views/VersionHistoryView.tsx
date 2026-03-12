'use client';

import { useMemo, useState, useCallback } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { History, Clock, User, FileText, MoreVertical } from 'lucide-react';

import {
  Button,
  IQPanelView,
  LinearTable,
  LinearTableColumn,
  linearTokens,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@synteraiq/design-system';
import { useFetchEntitiesWithVersions, type EntityWithVersionsItem } from '@/src/features/platform/audit/api/use-fetch-entities-with-versions';
import { useFetchEntityVersions } from '@/src/features/platform/audit/api/use-fetch-entity-versions';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { env } from '@/src/features/platform/common/config/env';

const ENTITY_TYPES = [
  { value: 'capex_proposal', label: 'CapEx Proposals' },
  { value: 'aop_project', label: 'AOP Projects' },
  { value: 'user', label: 'Users' },
  { value: 'role', label: 'Roles' },
  { value: 'department', label: 'Departments' },
];

export function VersionHistoryView() {
  const [entityType, setEntityType] = useState<string>('capex_proposal');
  const [pageSize] = useState(50);
  const [offset, setOffset] = useState(0);
  const [viewVersionEntity, setViewVersionEntity] = useState<{ entityId: string; versionNumber: number } | null>(null);
  const [compareEntity, setCompareEntity] = useState<{ entityId: string } | null>(null);
  const [snapshot, setSnapshot] = useState<Record<string, unknown> | null>(null);
  const [compareResult, setCompareResult] = useState<{ version_a: number; version_b: number; diff: Array<{ field: string; old_value: unknown; new_value: unknown }> } | null>(null);

  const { data, isLoading, isError, error } = useFetchEntitiesWithVersions(entityType, pageSize, offset);
  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  const { getAccessToken } = useAuth();

  const fetchSnapshot = useCallback(
    async (eid: string, versionNumber: number) => {
      const token = await getAccessToken();
      const res = await fetch(
        `${env.API_URL}/core/audit/entity/${encodeURIComponent(entityType)}/${encodeURIComponent(eid)}/versions/by-number/${versionNumber}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) throw new Error('Failed to load version');
      const json = await res.json();
      const d = json?.data ?? json;
      setSnapshot(d?.snapshot ?? null);
      setViewVersionEntity({ entityId: eid, versionNumber });
    },
    [entityType, getAccessToken]
  );

  const fetchCompare = useCallback(
    async (eid: string, versionA: number, versionB: number) => {
      const token = await getAccessToken();
      const res = await fetch(
        `${env.API_URL}/core/audit/entity/${encodeURIComponent(entityType)}/${encodeURIComponent(eid)}/versions/compare?version_a=${versionA}&version_b=${versionB}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) throw new Error('Failed to compare');
      const json = await res.json();
      const d = json?.data ?? json;
      setCompareResult({
        version_a: d?.version_a ?? versionA,
        version_b: d?.version_b ?? versionB,
        diff: d?.diff ?? [],
      });
      setCompareEntity({ entityId: eid });
    },
    [entityType, getAccessToken]
  );

  const columns: LinearTableColumn<EntityWithVersionsItem>[] = useMemo(
    () => [
      {
        key: 'display_name',
        label: 'Entity',
        render: (row) => (
          <div className="flex items-center gap-2">
            <FileText className="h-3.5 w-3.5 text-slate-500 shrink-0" />
            <span className={`${linearTokens.text.body.primary} font-medium truncate max-w-[220px]`} title={row.display_name || row.entity_id}>
              {row.display_name || row.entity_id.slice(0, 8) + '…'}
            </span>
          </div>
        ),
      },
      {
        key: 'version_count',
        label: 'Versions',
        render: (row) => (
          <span className={`${linearTokens.text.body.small} text-slate-600`}>
            v{row.version_count}
          </span>
        ),
      },
      {
        key: 'latest_action',
        label: 'Last action',
        render: (row) => (
          <span className={`${linearTokens.text.body.small} text-slate-600`}>
            {row.latest_action}
          </span>
        ),
      },
      {
        key: 'latest_performed_at',
        label: 'Last changed',
        render: (row) => (
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-500 shrink-0" />
            <span className={`${linearTokens.text.body.small} text-slate-600`}>
              {row.latest_performed_at
                ? formatDistanceToNow(new Date(row.latest_performed_at), { addSuffix: true })
                : '—'}
            </span>
          </div>
        ),
      },
      {
        key: 'latest_performed_by',
        label: 'Edited by',
        render: (row) => (
          <div className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-slate-500 shrink-0" />
            <span className={`${linearTokens.text.body.small}`}>
              {row.latest_performed_by ? String(row.latest_performed_by).slice(0, 8) + '…' : '—'}
            </span>
          </div>
        ),
      },
      {
        key: 'actions',
        label: '',
        render: (row) => (
          <RowVersionMenu
            entityType={entityType}
            entityId={row.entity_id}
            displayName={row.display_name || row.entity_id}
            versionCount={row.version_count}
            onViewVersion={fetchSnapshot}
            onCompare={() => {
            setCompareResult(null);
            setCompareEntity({ entityId: row.entity_id });
          }}
            fetchCompare={fetchCompare}
          />
        ),
      },
    ],
    [entityType, fetchSnapshot, fetchCompare]
  );

  return (
    <IQPanelView inputPlaceholder="Ask about version history or entity changes...">
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <History className="h-5 w-5 text-blue-500" />
          <h2 className={linearTokens.text.pageTitle}>Version History</h2>
        </div>
        <p className={`${linearTokens.text.body.small} text-slate-600`}>
          View version history by entity type. Each row shows the latest version; use the menu to open a specific version or compare two versions.
        </p>

        <div className="flex flex-wrap items-center gap-3 p-4 rounded-lg border border-border/40 bg-muted/20">
          <span className={`${linearTokens.text.body.small} font-medium`}>Entity type</span>
          <select
            value={entityType}
            onChange={(e) => {
              setEntityType(e.target.value);
              setOffset(0);
            }}
            className="h-9 px-3 min-w-[180px] text-sm rounded-md border border-border bg-background"
          >
            {ENTITY_TYPES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {isLoading && <p className={linearTokens.text.body.secondary}>Loading…</p>}
        {isError && (
          <p className="text-red-600 text-sm">
            {error instanceof Error ? error.message : 'Failed to load list'}
          </p>
        )}
        {!isLoading && !isError && (
          <>
            <p className={`${linearTokens.text.body.small} text-slate-600`}>
              {total} {total === 1 ? 'entity' : 'entities'} with version history
            </p>
            {items.length === 0 ? (
              <p className={`${linearTokens.text.body.secondary}`}>No entities with versions for this type.</p>
            ) : (
              <LinearTable<EntityWithVersionsItem>
                columns={columns}
                data={items}
                getItemId={(row: EntityWithVersionsItem) => row.entity_id}
              />
            )}
            {total > pageSize && (
              <div className="flex gap-2 items-center">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setOffset((o) => Math.max(0, o - pageSize))}
                  disabled={offset === 0}
                >
                  Previous
                </Button>
                <span className="text-sm text-slate-600">
                  {offset + 1}–{Math.min(offset + pageSize, total)} of {total}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setOffset((o) => o + pageSize)}
                  disabled={offset + pageSize >= total}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* View version snapshot modal */}
      <Dialog open={!!viewVersionEntity} onOpenChange={(open) => !open && setViewVersionEntity(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Version {viewVersionEntity?.versionNumber} snapshot
            </DialogTitle>
          </DialogHeader>
          {snapshot && (
            <pre className="text-xs bg-muted/30 p-4 rounded-md overflow-auto max-h-[60vh]">
              {JSON.stringify(snapshot, null, 2)}
            </pre>
          )}
        </DialogContent>
      </Dialog>

      {/* Compare versions modal */}
      <CompareVersionsDialog
        entityType={entityType}
        entityId={compareEntity?.entityId ?? ''}
        open={!!compareEntity}
        onOpenChange={(open) => !open && setCompareEntity(null)}
        onCompare={fetchCompare}
        compareResult={compareResult}
        onClearResult={() => setCompareResult(null)}
      />
    </IQPanelView>
  );
}

function RowVersionMenu({
  entityType,
  entityId,
  displayName,
  versionCount,
  onViewVersion,
  onCompare,
  fetchCompare,
}: {
  entityType: string;
  entityId: string;
  displayName: string;
  versionCount: number;
  onViewVersion: (entityId: string, versionNumber: number) => void;
  onCompare: () => void;
  fetchCompare: (entityId: string, versionA: number, versionB: number) => void;
}) {
  const maxMenuVersions = 10;
  const showVersions = Math.min(versionCount, maxMenuVersions);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
          <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 max-h-[70vh] overflow-y-auto">
        {Array.from({ length: showVersions }, (_, i) => i + 1).map((n) => (
          <DropdownMenuItem
            key={n}
            onClick={() => onViewVersion(entityId, n)}
            className="cursor-pointer"
          >
            View version {n}
          </DropdownMenuItem>
        ))}
        {versionCount > maxMenuVersions && (
          <DropdownMenuItem disabled className="text-muted-foreground">
            … and {versionCount - maxMenuVersions} more (use Compare for others)
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onCompare} className="cursor-pointer">
          Compare versions…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CompareVersionsDialog({
  entityType,
  entityId,
  open,
  onOpenChange,
  onCompare,
  compareResult,
  onClearResult,
}: {
  entityType: string;
  entityId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCompare: (entityId: string, versionA: number, versionB: number) => void | Promise<void>;
  compareResult: { version_a: number; version_b: number; diff: Array<{ field: string; old_value: unknown; new_value: unknown }> } | null;
  onClearResult: () => void;
}) {
  const [versionA, setVersionA] = useState<number>(1);
  const [versionB, setVersionB] = useState<number>(2);
  const [loading, setLoading] = useState(false);

  const handleCompare = async () => {
    if (!entityId) return;
    setLoading(true);
    try {
      await onCompare(entityId, versionA, versionB);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Compare two versions</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2">
              <span className="text-sm font-medium">Version A (older)</span>
              <input
                type="number"
                min={1}
                value={versionA}
                onChange={(e) => setVersionA(Number(e.target.value) || 1)}
                className="h-9 w-20 px-2 text-sm rounded-md border border-border bg-background"
              />
            </label>
            <label className="flex items-center gap-2">
              <span className="text-sm font-medium">Version B (newer)</span>
              <input
                type="number"
                min={1}
                value={versionB}
                onChange={(e) => setVersionB(Number(e.target.value) || 1)}
                className="h-9 w-20 px-2 text-sm rounded-md border border-border bg-background"
              />
            </label>
            <Button size="sm" onClick={handleCompare} disabled={loading || versionA === versionB}>
              Compare
            </Button>
          </div>
          {compareResult && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Changes (v{compareResult.version_a} → v{compareResult.version_b})</p>
                <Button variant="ghost" size="sm" onClick={onClearResult}>Clear</Button>
              </div>
              {compareResult.diff.length === 0 ? (
                <p className="text-sm text-slate-600">No field differences.</p>
              ) : (
                <div className="border border-border/60 rounded-md divide-y divide-border/60 max-h-[40vh] overflow-y-auto">
                  {compareResult.diff.map((d, i) => (
                    <div key={i} className="px-3 py-2 text-sm">
                      <span className="font-medium text-foreground">{d.field}</span>
                      <div className="mt-1 text-slate-600">
                        <span className="line-through text-red-600/80">{JSON.stringify(d.old_value)}</span>
                        {' → '}
                        <span className="text-green-700/80">{JSON.stringify(d.new_value)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

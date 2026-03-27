'use client';

import dagre from '@dagrejs/dagre';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  memo,
  type MouseEvent,
  type RefObject,
} from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  Panel,
  useNodesState,
  useEdgesState,
  useReactFlow,
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
  type OnEdgesChange,
  type OnNodesChange,
  Handle,
  Position,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Card, Skeleton, Button, Input } from '@synteraiq/design-system';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { env } from '@/src/features/platform/common/config/env';
import { ChevronDown, ChevronUp, Focus, Maximize2, Minimize2, RefreshCw } from 'lucide-react';

export interface DocumentKnowledgeGraphProps {
  documentId: string;
}

type GraphNodePayload = {
  id: string;
  label: string;
  entity_type: string;
  canonical_key?: string | null;
  properties?: Record<string, unknown>;
  source_chunk_id?: string | null;
  source_page?: number | null;
};

type GraphEdgePayload = {
  id: string;
  source: string;
  target: string;
  predicate: string;
  confidence?: number | null;
};

type GraphStats = {
  entity_count: number;
  relation_count: number;
  entities_by_type?: Record<string, number>;
};

const DAGRE_NODE_WIDTH = 240;
const DAGRE_NODE_HEIGHT = 88;
const LEGEND_COLLAPSE_AT = 6;

function getFullscreenElement(): Element | null {
  const d = document as Document & { webkitFullscreenElement?: Element | null };
  return document.fullscreenElement ?? d.webkitFullscreenElement ?? null;
}

async function requestFullscreenEl(el: HTMLElement): Promise<void> {
  const anyEl = el as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  if (el.requestFullscreen) {
    await el.requestFullscreen();
    return;
  }
  await anyEl.webkitRequestFullscreen?.();
}

async function exitFullscreenDoc(): Promise<void> {
  const d = document as Document & { webkitExitFullscreen?: () => Promise<void> | void };
  if (document.exitFullscreen) {
    await document.exitFullscreen();
    return;
  }
  await d.webkitExitFullscreen?.();
}

const ENTITY_TYPE_ACCENT: Record<string, string> = {
  person: 'hsl(220 70% 48%)',
  organization: 'hsl(280 55% 45%)',
  org: 'hsl(280 55% 45%)',
  location: 'hsl(145 55% 36%)',
  product: 'hsl(32 90% 42%)',
  concept: 'hsl(200 60% 42%)',
  event: 'hsl(350 65% 45%)',
  document: 'hsl(265 45% 45%)',
  default: 'hsl(215 16% 42%)',
};

function accentForEntityType(entityType: string): string {
  const key = entityType.trim().toLowerCase();
  return ENTITY_TYPE_ACCENT[key] ?? ENTITY_TYPE_ACCENT.default;
}

function layoutWithDagre(
  nodes: Node[],
  edges: Edge[],
  rankdir: 'TB' | 'LR'
): Node[] {
  if (nodes.length === 0) return [];

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir,
    nodesep: rankdir === 'LR' ? 64 : 52,
    ranksep: rankdir === 'LR' ? 52 : 64,
    marginx: 28,
    marginy: 28,
  });

  const w = DAGRE_NODE_WIDTH;
  const h = DAGRE_NODE_HEIGHT;

  nodes.forEach((n) => g.setNode(n.id, { width: w, height: h }));

  const pairSeen = new Set<string>();
  edges.forEach((e) => {
    if (!g.hasNode(e.source) || !g.hasNode(e.target)) return;
    const pair = `${e.source}\0${e.target}`;
    if (pairSeen.has(pair)) return;
    pairSeen.add(pair);
    g.setEdge(e.source, e.target);
  });

  dagre.layout(g);

  return nodes.map((n) => {
    const np = g.node(n.id);
    if (!np) {
      return { ...n, position: n.position ?? { x: 0, y: 0 } };
    }
    return {
      ...n,
      position: {
        x: np.x - w / 2,
        y: np.y - h / 2,
      },
    };
  });
}

function neighborSetForNode(edgeList: Edge[], nodeId: string): Set<string> {
  const s = new Set<string>();
  edgeList.forEach((e) => {
    if (e.source === nodeId) s.add(e.target);
    if (e.target === nodeId) s.add(e.source);
  });
  return s;
}

function applyFocusDimming(nodes: Node[], edges: Edge[], selectedId: string | null): { nodes: Node[]; edges: Edge[] } {
  if (!selectedId) {
    return {
      nodes: nodes.map((n) => ({ ...n, style: undefined })),
      edges: edges.map((e) => ({ ...e, style: undefined })),
    };
  }
  const neighbors = neighborSetForNode(edges, selectedId);
  const keep = new Set([selectedId, ...neighbors]);
  return {
    nodes: nodes.map((n) => ({
      ...n,
      style: { opacity: keep.has(n.id) ? 1 : 0.22 },
    })),
    edges: edges.map((e) => {
      const incident = e.source === selectedId || e.target === selectedId;
      return {
        ...e,
        style: { opacity: incident ? 1 : 0.12 },
      };
    }),
  };
}

const KnowledgeGraphEdge = memo(
  ({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
  }: EdgeProps) => {
    const [edgePath, labelX, labelY] = getSmoothStepPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
    });
    const predicate = typeof data?.predicate === 'string' ? data.predicate : '';
    const showLabels = data?.showLabels !== false;
    const short =
      predicate.length > 36 ? `${predicate.slice(0, 34)}…` : predicate;

    return (
      <>
        <BaseEdge id={id} path={edgePath} style={{ strokeWidth: 1.25 }} />
        {showLabels && predicate ? (
          <EdgeLabelRenderer>
            <div
              className="nodrag nopan rounded border border-border bg-background/95 px-1.5 py-1 text-[13px] leading-tight text-muted-foreground shadow-sm max-w-[180px] truncate"
              style={{
                transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                pointerEvents: 'all',
              }}
              title={predicate}
            >
              {short}
            </div>
          </EdgeLabelRenderer>
        ) : null}
      </>
    );
  }
);
KnowledgeGraphEdge.displayName = 'KnowledgeGraphEdge';

const edgeTypes = { kbGraph: KnowledgeGraphEdge };

function KbEntityNode({ data, selected }: NodeProps) {
  const label = typeof data?.label === 'string' ? data.label : '';
  const entityType = typeof data?.entity_type === 'string' ? data.entity_type : 'entity';
  const accent =
    typeof data?.accent === 'string' ? data.accent : accentForEntityType(entityType);

  const handleClass =
    '!h-2 !w-2 !min-h-0 !min-w-0 !border-2 !border-border !bg-background';

  return (
    <div
      className={`relative max-w-full rounded-md border border-border bg-card px-2.5 py-2 text-[13px] leading-snug shadow-sm whitespace-pre-wrap transition-shadow sm:max-w-[260px] ${
        selected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''
      }`}
      style={{ borderLeftWidth: 4, borderLeftColor: accent }}
    >
      <Handle type="target" position={Position.Top} className={handleClass} />
      <Handle type="source" position={Position.Bottom} className={handleClass} />
      <Handle type="target" position={Position.Left} className={handleClass} />
      <Handle type="source" position={Position.Right} className={handleClass} />
      <div className="text-[13px] font-medium uppercase tracking-wide text-muted-foreground truncate">
        {entityType}
      </div>
      <div className="mt-0.5">{label}</div>
    </div>
  );
}

const nodeTypes = { kbEntity: KbEntityNode };

function FitViewOnGraphChange({
  nodeCount,
  edgeCount,
  layoutKey,
}: {
  nodeCount: number;
  edgeCount: number;
  layoutKey: string;
}) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    if (nodeCount === 0) return;
    const id = requestAnimationFrame(() => {
      fitView({ padding: 0.15, duration: 220 });
    });
    return () => cancelAnimationFrame(id);
  }, [nodeCount, edgeCount, layoutKey, fitView]);

  useEffect(() => {
    if (nodeCount === 0) return;
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        fitView({ padding: 0.12, duration: 0 });
      }, 120);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      clearTimeout(timer);
    };
  }, [fitView, nodeCount]);

  return null;
}

function FitGraphButton() {
  const { fitView } = useReactFlow();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-9 shrink-0 text-sm"
      title="Fit graph in view"
      onClick={() => fitView({ padding: 0.15, duration: 220 })}
    >
      <Focus className="h-4 w-4 mr-1" />
      Fit
    </Button>
  );
}

function FocusNodeEffect({ focus }: { focus: { id: string; seq: number } | null }) {
  const { fitView, getNode } = useReactFlow();

  useEffect(() => {
    if (!focus?.id) return;
    const node = getNode(focus.id);
    if (node) {
      fitView({ nodes: [{ id: focus.id }], padding: 0.2, duration: 280 });
    }
  }, [focus?.seq, focus?.id, fitView, getNode]);

  return null;
}

/** Refit when the flow container resizes (layout, split pane, fullscreen) so viewport matches real dimensions. */
function ResizeFlowRefit({
  layoutKey,
  expanded,
  containerRef,
}: {
  layoutKey: string;
  expanded: boolean;
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  const { fitView } = useReactFlow();

  const run = useCallback(() => {
    window.dispatchEvent(new Event('resize'));
    fitView({ padding: 0.15, duration: 0 });
  }, [fitView]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(run);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [layoutKey, run, containerRef]);

  useEffect(() => {
    if (!expanded) return;
    const t0 = setTimeout(run, 0);
    const t1 = setTimeout(run, 80);
    const t2 = setTimeout(run, 250);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [expanded, run]);

  return null;
}

function GraphCanvasInner({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onNodeClick,
  onPaneClick,
  layoutKey,
  focusNode,
  expanded,
}: {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange<Node>;
  onEdgesChange: OnEdgesChange<Edge>;
  onNodeClick: (e: MouseEvent, node: Node) => void;
  onPaneClick: () => void;
  layoutKey: string;
  focusNode: { id: string; seq: number } | null;
  expanded: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={containerRef} className="absolute inset-0 min-h-0 min-w-0">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodesConnectable={false}
        nodesDraggable={false}
        elementsSelectable
        fitView
        minZoom={0.15}
        maxZoom={1.6}
        proOptions={{ hideAttribution: true }}
      >
        <FitViewOnGraphChange
          nodeCount={nodes.length}
          edgeCount={edges.length}
          layoutKey={layoutKey}
        />
        <ResizeFlowRefit
          layoutKey={layoutKey}
          expanded={expanded}
          containerRef={containerRef}
        />
        <FocusNodeEffect focus={focusNode} />
        <Panel position="top-right" className="!m-2">
          <FitGraphButton />
        </Panel>
        <Background />
        <Controls className="!m-1 sm:!m-2 [&_button]:!h-8 [&_button]:!w-8 sm:[&_button]:!h-9 sm:[&_button]:!w-9" />
        <MiniMap
          pannable
          zoomable
          className="!bg-card hidden min-[480px]:block !scale-75 sm:!scale-100 origin-bottom-right"
        />
      </ReactFlow>
    </div>
  );
}

export function DocumentKnowledgeGraph({ documentId }: DocumentKnowledgeGraphProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<GraphStats | null>(null);
  const [raw, setRaw] = useState<{ nodes: GraphNodePayload[]; edges: GraphEdgePayload[] } | null>(
    null
  );
  const [entityTypeFilter, setEntityTypeFilter] = useState('');
  const [minConfidence, setMinConfidence] = useState<number | ''>('');
  const [labelSearch, setLabelSearch] = useState('');
  const [legendHighlightType, setLegendHighlightType] = useState<string | null>(null);
  const [legendExpanded, setLegendExpanded] = useState(false);
  const [layoutRankDir, setLayoutRankDir] = useState<'TB' | 'LR'>('TB');
  const [focusNode, setFocusNode] = useState<{ id: string; seq: number } | null>(null);
  const fullscreenRef = useRef<HTMLDivElement>(null);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);
  const [immersiveFallback, setImmersiveFallback] = useState(false);

  const graphExpanded = isBrowserFullscreen || immersiveFallback;

  useEffect(() => {
    const sync = () => {
      const el = fullscreenRef.current;
      const fs = getFullscreenElement();
      setIsBrowserFullscreen(el != null && fs === el);
    };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync as EventListener);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync as EventListener);
    };
  }, []);

  useEffect(() => {
    if (!immersiveFallback) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [immersiveFallback]);

  useEffect(() => {
    if (!immersiveFallback) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setImmersiveFallback(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [immersiveFallback]);

  useEffect(() => {
    if (!graphExpanded) return;
    const id = requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
    return () => cancelAnimationFrame(id);
  }, [graphExpanded]);

  const toggleGraphFullscreen = useCallback(async () => {
    const el = fullscreenRef.current;
    if (!el) return;

    if (immersiveFallback) {
      setImmersiveFallback(false);
      return;
    }

    const fsEl = getFullscreenElement();
    if (fsEl === el) {
      try {
        await exitFullscreenDoc();
      } catch {
        /* ignore */
      }
      return;
    }

    const canFs = typeof document.fullscreenEnabled === 'boolean' ? document.fullscreenEnabled : true;
    if (!canFs) {
      setImmersiveFallback(true);
      return;
    }

    try {
      await requestFullscreenEl(el);
    } catch {
      setImmersiveFallback(true);
    }
  }, [immersiveFallback]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const token = authStorage.getAccessToken();
    const headers: HeadersInit = { Accept: 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const base = env.API_URL;

    const graphParams = new URLSearchParams({
      node_limit: '200',
      edge_limit: '500',
    });
    if (entityTypeFilter) graphParams.set('entity_type', entityTypeFilter);
    if (minConfidence !== '') graphParams.set('min_confidence', String(minConfidence));

    try {
      const [statsRes, graphRes] = await Promise.all([
        fetch(`${base}/knowledge/documents/${documentId}/graph/stats`, { headers }),
        fetch(`${base}/knowledge/documents/${documentId}/graph?${graphParams.toString()}`, {
          headers,
        }),
      ]);

      if (!statsRes.ok || !graphRes.ok) {
        throw new Error('Failed to load knowledge graph');
      }

      const statsJson = await statsRes.json();
      const graphJson = await graphRes.json();
      const d = statsJson?.data;
      if (d) {
        setStats({
          entity_count: d.entity_count ?? 0,
          relation_count: d.relation_count ?? 0,
          entities_by_type:
            typeof d.entities_by_type === 'object' && d.entities_by_type !== null
              ? (d.entities_by_type as Record<string, number>)
              : undefined,
        });
      }
      const payload = graphJson?.data;
      setRaw({
        nodes: payload?.nodes ?? [],
        edges: payload?.edges ?? [],
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load graph');
      setRaw(null);
    } finally {
      setLoading(false);
    }
  }, [documentId, entityTypeFilter, minConfidence]);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredNodes = useMemo(() => {
    let nodes = raw?.nodes ?? [];
    const q = labelSearch.trim().toLowerCase();
    if (q) {
      nodes = nodes.filter(
        (n) =>
          n.label.toLowerCase().includes(q) ||
          (n.entity_type || '').toLowerCase().includes(q)
      );
    }
    if (legendHighlightType) {
      nodes = nodes.filter((n) => (n.entity_type || 'entity') === legendHighlightType);
    }
    return nodes;
  }, [raw, labelSearch, legendHighlightType]);

  const filteredEdges = useMemo(() => {
    const ids = new Set(filteredNodes.map((n) => n.id));
    return (raw?.edges ?? []).filter((e) => ids.has(e.source) && ids.has(e.target));
  }, [raw, filteredNodes]);

  const nodesById = useMemo(() => {
    const m = new Map<string, GraphNodePayload>();
    raw?.nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [raw]);

  const legendTypes = useMemo(() => {
    if (!raw?.nodes.length) return [];
    const s = new Set<string>();
    raw.nodes.forEach((n) => s.add(n.entity_type || 'entity'));
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [raw]);

  const entityTypeOptions = useMemo(() => {
    const fromStats = stats?.entities_by_type;
    if (fromStats && Object.keys(fromStats).length > 0) {
      return Object.keys(fromStats).sort((a, b) => a.localeCompare(b));
    }
    return legendTypes;
  }, [stats?.entities_by_type, legendTypes]);

  const flowNodes = useMemo((): Node[] => {
    if (!filteredNodes.length) return [];
    return filteredNodes.map((n) => ({
      id: n.id,
      type: 'kbEntity',
      position: { x: 0, y: 0 },
      data: {
        label: n.label,
        entity_type: n.entity_type,
        accent: accentForEntityType(n.entity_type),
      },
    }));
  }, [filteredNodes]);

  const flowEdges = useMemo((): Edge[] => {
    if (!filteredEdges.length) return [];
    return filteredEdges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      type: 'kbGraph',
      data: { predicate: e.predicate, showLabels: true },
      markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
    }));
  }, [filteredEdges]);

  const layoutKey = `${layoutRankDir}-${flowNodes.length}-${flowEdges.length}-${graphExpanded ? 'fs' : 'std'}`;

  const layoutedNodes = useMemo(
    () => layoutWithDagre(flowNodes, flowEdges, layoutRankDir),
    [flowNodes, flowEdges, layoutRankDir]
  );

  const handleFindFirst = useCallback(() => {
    const q = labelSearch.trim().toLowerCase();
    const list = q
      ? (raw?.nodes ?? []).filter(
          (n) =>
            n.label.toLowerCase().includes(q) ||
            (n.entity_type || '').toLowerCase().includes(q)
        )
      : filteredNodes;
    const first = list[0];
    if (first) {
      setFocusNode((prev) => ({
        id: first.id,
        seq: (prev?.seq ?? 0) + 1,
      }));
    }
  }, [labelSearch, raw?.nodes, filteredNodes]);

  const legendShown = legendExpanded ? legendTypes : legendTypes.slice(0, LEGEND_COLLAPSE_AT);
  const legendHiddenCount = Math.max(0, legendTypes.length - LEGEND_COLLAPSE_AT);

  return (
    <div
      ref={fullscreenRef}
      className={`flex min-h-0 min-w-0 flex-1 flex-col bg-background ${
        graphExpanded
          ? 'h-[100dvh] max-h-[100dvh] min-h-0 flex-1 basis-0 overflow-hidden [&:fullscreen]:h-full [&:fullscreen]:min-h-0'
          : ''
      } ${immersiveFallback ? 'fixed inset-0 z-[200] shadow-2xl' : ''}`}
    >
      <div className="flex-shrink-0 border-b px-2 py-2 sm:px-3 flex flex-col gap-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h3 className="text-base font-medium">Knowledge graph</h3>
            {stats ? (
              <p className="text-[13px] text-muted-foreground">
                {stats.entity_count} entities · {stats.relation_count} relations
                {(entityTypeFilter || minConfidence !== '') && (
                  <span className="ml-1">(filtered fetch)</span>
                )}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 shrink-0 text-sm"
              title={graphExpanded ? 'Exit fullscreen' : 'Fullscreen graph (filters stay visible)'}
              onClick={() => void toggleGraphFullscreen()}
            >
              {graphExpanded ? (
                <>
                  <Minimize2 className="h-4 w-4 mr-1" />
                  Exit
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4 mr-1" />
                  Fullscreen
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 shrink-0 text-sm"
              onClick={() => void load()}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex min-w-0 flex-1 flex-col gap-1 sm:max-w-xs">
            <label className="text-[12px] uppercase text-muted-foreground">Search labels</label>
            <div className="flex gap-1">
              <Input
                value={labelSearch}
                onChange={(e) => setLabelSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleFindFirst();
                }}
                placeholder="Filter by label or type…"
                className="h-9 text-sm"
              />
              <Button type="button" variant="secondary" size="sm" className="h-9 shrink-0 text-sm" onClick={handleFindFirst}>
                Find
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] uppercase text-muted-foreground">Entity type (API)</label>
            <select
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              value={entityTypeFilter}
              onChange={(e) => setEntityTypeFilter(e.target.value)}
            >
              <option value="">All types</option>
              {entityTypeOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                  {stats?.entities_by_type?.[t] != null ? ` (${stats.entities_by_type[t]})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] uppercase text-muted-foreground">Min confidence</label>
            <select
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              value={minConfidence === '' ? '' : String(minConfidence)}
              onChange={(e) => {
                const v = e.target.value;
                setMinConfidence(v === '' ? '' : Number(v));
              }}
            >
              <option value="">Any</option>
              <option value="0.25">0.25</option>
              <option value="0.35">0.35</option>
              <option value="0.5">0.5</option>
            </select>
          </div>
          <div className="flex gap-1">
            <Button
              type="button"
              variant={layoutRankDir === 'TB' ? 'secondary' : 'outline'}
              size="sm"
              className="h-9 text-sm"
              onClick={() => setLayoutRankDir('TB')}
            >
              TB
            </Button>
            <Button
              type="button"
              variant={layoutRankDir === 'LR' ? 'secondary' : 'outline'}
              size="sm"
              className="h-9 text-sm"
              onClick={() => setLayoutRankDir('LR')}
            >
              LR
            </Button>
          </div>
        </div>

        {legendTypes.length > 0 ? (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border/60 pt-2">
            <span className="text-[12px] text-muted-foreground">Highlight type</span>
            <button
              type="button"
              className={`text-[12px] rounded px-1.5 py-0.5 ${legendHighlightType === null ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted'}`}
              onClick={() => setLegendHighlightType(null)}
            >
              All
            </button>
            {legendShown.map((t) => (
              <button
                key={t}
                type="button"
                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[12px] ${
                  legendHighlightType === t ? 'bg-primary/15 ring-1 ring-primary' : 'hover:bg-muted'
                }`}
                onClick={() => setLegendHighlightType((prev) => (prev === t ? null : t))}
                title={`Show only ${t}`}
              >
                <span
                  className="inline-block h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: accentForEntityType(t) }}
                  aria-hidden
                />
                <span className="max-w-[100px] truncate">{t}</span>
              </button>
            ))}
            {legendHiddenCount > 0 ? (
              <button
                type="button"
                className="inline-flex items-center gap-0.5 text-[12px] text-muted-foreground hover:text-foreground"
                onClick={() => setLegendExpanded((e) => !e)}
              >
                {legendExpanded ? (
                  <>
                    <ChevronUp className="h-3 w-3" /> Show less
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3 w-3" /> +{legendHiddenCount} types
                  </>
                )}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div
        className={`relative flex min-w-0 flex-1 flex-col min-h-0 overflow-hidden ${
          graphExpanded ? 'min-h-0 flex-1 basis-0' : 'min-h-[min(55vh,420px)] lg:min-h-[280px]'
        }`}
      >
        {loading ? (
          <div className="p-4 w-full">
            <Card className="p-4">
              <Skeleton className="h-[320px] w-full" />
            </Card>
          </div>
        ) : error ? (
          <div className="flex flex-col gap-2 p-4">
            <p className="text-base text-destructive">{error}</p>
            <Button type="button" variant="outline" size="sm" className="h-9 w-fit text-sm" onClick={() => void load()}>
              Retry
            </Button>
          </div>
        ) : !raw?.nodes.length ? (
          <div className="p-4 text-base text-muted-foreground">
            No graph data yet. Run document ingestion on this document from the Upload tab, then refresh.
          </div>
        ) : !filteredNodes.length ? (
          <div className="p-4 text-base text-muted-foreground">
            No nodes match the current filters. Clear search or type highlight.
          </div>
        ) : (
          <div
            className={`flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${
              graphExpanded ? 'basis-0' : ''
            }`}
          >
            <ReactFlowProvider>
              <GraphExplorer
                layoutedNodes={layoutedNodes}
                flowEdges={flowEdges}
                rawEdges={filteredEdges}
                nodesById={nodesById}
                layoutKey={layoutKey}
                focusNode={focusNode}
                expanded={graphExpanded}
              />
            </ReactFlowProvider>
          </div>
        )}
      </div>
    </div>
  );
}

function GraphExplorer({
  layoutedNodes,
  flowEdges,
  rawEdges,
  nodesById,
  layoutKey,
  focusNode,
  expanded,
}: {
  layoutedNodes: Node[];
  flowEdges: Edge[];
  rawEdges: GraphEdgePayload[];
  nodesById: Map<string, GraphNodePayload>;
  layoutKey: string;
  focusNode: { id: string; seq: number } | null;
  expanded: boolean;
}) {
  const [showEdgeLabels, setShowEdgeLabels] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const edgesWithLabelFlag = useMemo(
    () =>
      flowEdges.map((e) => ({
        ...e,
        data: { ...e.data, showLabels: showEdgeLabels },
      })),
    [flowEdges, showEdgeLabels]
  );

  const dimmed = useMemo(() => {
    const baseNodes = layoutedNodes.map((n) => ({ ...n }));
    const baseEdges = edgesWithLabelFlag.map((e) => ({ ...e }));
    return applyFocusDimming(baseNodes, baseEdges, selectedId);
  }, [layoutedNodes, edgesWithLabelFlag, selectedId]);

  const [nodes, setNodes, onNodesChange] = useNodesState(dimmed.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(dimmed.edges);

  useEffect(() => {
    setNodes(dimmed.nodes);
  }, [dimmed.nodes, setNodes]);

  useEffect(() => {
    setEdges(dimmed.edges);
  }, [dimmed.edges, setEdges]);

  const selected = selectedId ? nodesById.get(selectedId) : undefined;

  const connections = useMemo((): { out: GraphEdgePayload[]; inc: GraphEdgePayload[] } => {
    if (!selectedId) return { out: [], inc: [] };
    const out = rawEdges.filter((e) => e.source === selectedId);
    const inc = rawEdges.filter((e) => e.target === selectedId);
    return { out, inc };
  }, [rawEdges, selectedId]);

  return (
    <div
      className={`flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row ${expanded ? 'min-h-0 flex-1 basis-0' : ''}`}
    >
      <div
        className={`relative flex min-h-0 min-w-0 flex-1 flex-col border-border lg:border-r ${
          expanded ? 'min-h-0 flex-1 basis-0' : 'min-h-[min(50vh,380px)] lg:min-h-[240px]'
        }`}
      >
        <div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-5rem)] flex-wrap items-center gap-2 sm:max-w-none">
          <div className="flex max-w-[calc(100%-6rem)] items-center gap-2 rounded-md border border-border bg-background/95 px-2 py-1 shadow-sm">
            <span className="text-[12px] text-muted-foreground whitespace-nowrap">Edge labels</span>
            <button
              type="button"
              role="switch"
              aria-checked={showEdgeLabels}
              onClick={() => setShowEdgeLabels((v) => !v)}
              className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                showEdgeLabels ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-background shadow transition-transform ${
                  showEdgeLabels ? 'translate-x-4' : ''
                }`}
              />
            </button>
          </div>
        </div>
        <GraphCanvasInner
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={(_, n) => setSelectedId(n.id)}
          onPaneClick={() => setSelectedId(null)}
          layoutKey={layoutKey}
          focusNode={focusNode}
          expanded={expanded}
        />
      </div>
      <aside
        className={`w-full shrink-0 overflow-y-auto border-t border-border bg-muted/20 p-3 text-sm lg:w-72 lg:max-w-none lg:border-t-0 lg:border-l ${
          expanded ? 'max-h-[min(40vh,320px)] lg:max-h-none lg:max-w-[16rem]' : 'max-h-[42vh] lg:max-h-none'
        }`}
      >
        {selected ? (
          <>
            <h4 className="text-[13px] font-semibold text-foreground mb-2">Entity</h4>
            <dl className="space-y-2">
              <div>
                <dt className="text-[12px] uppercase text-muted-foreground">Label</dt>
                <dd className="mt-0.5 break-words">{selected.label}</dd>
              </div>
              <div>
                <dt className="text-[12px] uppercase text-muted-foreground">Type</dt>
                <dd className="mt-0.5">{selected.entity_type}</dd>
              </div>
              {(connections.out.length > 0 || connections.inc.length > 0) && (
                <div className="pt-1 border-t border-border/60">
                  <dt className="text-[12px] uppercase text-muted-foreground mb-1">Connections</dt>
                  <dd className="space-y-2 max-h-48 overflow-y-auto">
                    {connections.out.length > 0 ? (
                      <div>
                        <p className="text-[12px] font-medium text-muted-foreground mb-0.5">Outgoing</p>
                        <ul className="space-y-1">
                          {connections.out.map((e) => (
                            <li key={e.id} className="text-[12px] leading-snug">
                              <span className="text-muted-foreground">{e.predicate}</span>
                              {' → '}
                              <span className="font-medium">
                                {nodesById.get(e.target)?.label ?? e.target.slice(0, 8)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {connections.inc.length > 0 ? (
                      <div>
                        <p className="text-[12px] font-medium text-muted-foreground mb-0.5">Incoming</p>
                        <ul className="space-y-1">
                          {connections.inc.map((e) => (
                            <li key={e.id} className="text-[12px] leading-snug">
                              <span className="font-medium">
                                {nodesById.get(e.source)?.label ?? e.source.slice(0, 8)}
                              </span>
                              {' '}
                              <span className="text-muted-foreground">→ {e.predicate}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </dd>
                </div>
              )}
              {selected.canonical_key ? (
                <div>
                  <dt className="text-[12px] uppercase text-muted-foreground">Canonical</dt>
                  <dd className="mt-0.5 break-all font-mono text-[12px]">{selected.canonical_key}</dd>
                </div>
              ) : null}
              {selected.source_page != null ? (
                <div>
                  <dt className="text-[12px] uppercase text-muted-foreground">Page</dt>
                  <dd className="mt-0.5">{selected.source_page}</dd>
                </div>
              ) : null}
              {selected.source_chunk_id ? (
                <div>
                  <dt className="text-[12px] uppercase text-muted-foreground">Chunk</dt>
                  <dd className="mt-0.5 break-all font-mono text-[12px]">{selected.source_chunk_id}</dd>
                </div>
              ) : null}
              {selected.properties && Object.keys(selected.properties).length > 0 ? (
                <div>
                  <dt className="text-[12px] uppercase text-muted-foreground">Properties</dt>
                  <dd className="mt-0.5">
                    <pre className="text-[12px] whitespace-pre-wrap break-all font-mono bg-muted/50 rounded p-1.5 max-h-40 overflow-auto">
                      {JSON.stringify(selected.properties, null, 2)}
                    </pre>
                  </dd>
                </div>
              ) : null}
            </dl>
          </>
        ) : (
          <p className="text-muted-foreground text-[13px] leading-relaxed">
            Select a node for details, connections, and provenance.
          </p>
        )}
      </aside>
    </div>
  );
}

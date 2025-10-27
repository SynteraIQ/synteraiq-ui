'use client';

import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import {
    IQPanelView,
    LinearTable,
    Badge,
    Button,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@synteraiq/design-system';
// Sheet components not available in design system yet
// import {
//     Sheet,
//     SheetContent,
//     SheetDescription,
//     SheetHeader,
//     SheetTitle,
// } from '@synteraiq/design-system/shadcn';
import { PlayCircle, XCircle, CheckCircle2, Clock, Eye, RotateCw, AlertCircle, Loader2, Filter, Calendar, X as XIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFetchWorkflowRuns } from '@/src/features/workflow/api/useFetchWorkflowRuns';
import { useState } from 'react';
import { RunDetailView } from './RunDetailView';

interface WorkflowRunsIQViewProps {
    accountSlug: string;
}

interface WorkflowRun {
    id: string;
    workflow_name: string;
    workflow_id: string;
    status: 'running' | 'completed' | 'failed' | 'pending';
    started_at: string;
    completed_at?: string;
    duration_seconds?: number;
    triggered_by: string;
    trigger_type: 'manual' | 'scheduled' | 'event';
    scope: 'account' | 'workspace' | 'playbook';
    context?: {
        workspace_name?: string;
        playbook_name?: string;
    };
}

export const WorkflowRunsIQViewComponent = ({ accountSlug }: WorkflowRunsIQViewProps) => {
    const router = useRouter();
    const [statusFilter, setStatusFilter] = useState<WorkflowRun['status'] | 'all'>('all');
    const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
    const [page, setPage] = useState(1);
    const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const pageSize = 20;

    // Fetch workflow runs from API
    const { data, isLoading, error, refetch } = useFetchWorkflowRuns({
        status: statusFilter === 'all' ? undefined : statusFilter,
        page,
        page_size: pageSize,
    });

    // Get total pages
    const totalPages = data ? Math.ceil(data.total / pageSize) : 0;

    // Check if filters are active
    const hasActiveFilters = statusFilter !== 'all' || dateRange.from || dateRange.to;

    // Clear all filters
    const clearFilters = () => {
        setStatusFilter('all');
        setDateRange({});
        setPage(1);
    };

    // Map API response to UI format
    const workflowRuns: WorkflowRun[] = data?.runs?.map(run => {
        // Calculate duration if both timestamps exist
        let duration_seconds: number | undefined;
        if (run.started_at && run.completed_at) {
            const start = new Date(run.started_at).getTime();
            const end = new Date(run.completed_at).getTime();
            duration_seconds = Math.floor((end - start) / 1000);
        }

        return {
            id: run.id,
            workflow_name: run.context?.workflow_name || run.workflow_definition_id,
            workflow_id: run.workflow_definition_id,
            status: run.status as WorkflowRun['status'],
            started_at: run.started_at || new Date().toISOString(),
            completed_at: run.completed_at || undefined,
            duration_seconds,
            triggered_by: run.context?.started_by_email || run.context?.started_by_name || 'System',
            trigger_type: run.context?.trigger_type || 'manual',
            scope: run.context?.scope || 'account',
            context: {
                workspace_name: run.context?.workspace_name,
                playbook_name: run.context?.playbook_name,
            },
        };
    }) || [];

    const formatDuration = (seconds?: number) => {
        if (!seconds) return '-';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    const getStatusIcon = (status: WorkflowRun['status']) => {
        switch (status) {
            case 'completed':
                return <CheckCircle2 className="h-4 w-4 text-green-600" />;
            case 'running':
                return <PlayCircle className="h-4 w-4 text-blue-600 animate-pulse" />;
            case 'failed':
                return <XCircle className="h-4 w-4 text-red-600" />;
            case 'pending':
                return <Clock className="h-4 w-4 text-yellow-600" />;
        }
    };

    const getStatusBadge = (status: WorkflowRun['status']) => {
        switch (status) {
            case 'completed':
                return <Badge variant="success">Completed</Badge>;
            case 'running':
                return <Badge variant="default" className="bg-blue-500">Running</Badge>;
            case 'failed':
                return <Badge variant="destructive">Failed</Badge>;
            case 'pending':
                return <Badge variant="secondary" className="bg-yellow-500 text-white">Pending</Badge>;
        }
    };

    const columns = [
        {
            key: 'workflow',
            label: 'Workflow',
            sortable: true,
            render: (run: WorkflowRun) => (
                <div className="flex items-center gap-2">
                    {getStatusIcon(run.status)}
                    <div className="flex flex-col gap-1">
                        <span className="font-medium text-sm">{run.workflow_name}</span>
                        {run.context?.playbook_name && (
                            <span className="text-xs text-muted-foreground">
                                {run.context.playbook_name}
                            </span>
                        )}
                        {run.context?.workspace_name && (
                            <span className="text-xs text-muted-foreground">
                                {run.context.workspace_name}
                            </span>
                        )}
                    </div>
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (run: WorkflowRun) => (
                <div className="flex flex-col gap-1">
                    {getStatusBadge(run.status)}
                    <span className="text-xs text-muted-foreground">
                        {new Date(run.started_at).toLocaleString()}
                    </span>
                </div>
            ),
        },
        {
            key: 'duration',
            label: 'Duration',
            sortable: true,
            render: (run: WorkflowRun) => (
                <span className="text-sm text-muted-foreground">
                    {formatDuration(run.duration_seconds)}
                </span>
            ),
        },
        {
            key: 'trigger',
            label: 'Triggered By',
            sortable: true,
            render: (run: WorkflowRun) => (
                <div className="flex flex-col gap-1">
                    <span className="text-sm">{run.triggered_by}</span>
                    <Badge variant="outline" className="text-xs w-fit">
                        {run.trigger_type}
                    </Badge>
                </div>
            ),
        },
        {
            key: 'scope',
            label: 'Scope',
            sortable: true,
            render: (run: WorkflowRun) => (
                <Badge
                    variant={
                        run.scope === 'account'
                            ? 'default'
                            : run.scope === 'workspace'
                            ? 'secondary'
                            : 'outline'
                    }
                >
                    {run.scope === 'account' && '🌐 Account'}
                    {run.scope === 'workspace' && '🏢 Workspace'}
                    {run.scope === 'playbook' && '📘 Playbook'}
                </Badge>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            sortable: false,
            render: (run: WorkflowRun) => (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRunId(run.id);
                        setIsDetailOpen(true);
                    }}
                >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                </Button>
            ),
        },
    ];

    return (
        <IQPanelView showChat={false}>
            <div className="flex-1 overflow-auto p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">Workflow Runs</h1>
                            <p className="text-sm text-muted-foreground mt-1">
                                Execution history and real-time status for all workflows
                            </p>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => refetch()}
                            disabled={isLoading}
                        >
                            <RotateCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                    </div>

                    {/* Filters Bar */}
                    <div className="flex items-center gap-3 p-4 rounded-lg border bg-card">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        <div className="flex items-center gap-2 flex-1">
                            <Select
                                value={statusFilter}
                                onValueChange={(value) => {
                                    setStatusFilter(value as WorkflowRun['status'] | 'all');
                                    setPage(1);
                                }}
                            >
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="running">
                                        <div className="flex items-center gap-2">
                                            <PlayCircle className="h-3.5 w-3.5 text-blue-600" />
                                            Running
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="completed">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                                            Completed
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="failed">
                                        <div className="flex items-center gap-2">
                                            <XCircle className="h-3.5 w-3.5 text-red-600" />
                                            Failed
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="pending">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-3.5 w-3.5 text-yellow-600" />
                                            Pending
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            {hasActiveFilters && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearFilters}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    <XIcon className="h-4 w-4 mr-1" />
                                    Clear filters
                                </Button>
                            )}
                        </div>

                        <div className="text-sm text-muted-foreground">
                            {data?.total || 0} total runs
                        </div>
                    </div>

                    {/* Loading State */}
                    {isLoading && !data && (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                            <span className="ml-3 text-sm text-muted-foreground">Loading workflow runs...</span>
                        </div>
                    )}

                    {/* Error State */}
                    {error && (
                        <div className="flex flex-col items-center justify-center py-12 space-y-4">
                            <div className="flex items-center gap-2 text-destructive">
                                <AlertCircle className="h-5 w-5" />
                                <span className="font-medium">Failed to load workflow runs</span>
                            </div>
                            <p className="text-sm text-muted-foreground text-center max-w-md">
                                {(error as Error).message || 'An error occurred while fetching workflow runs. Please try again.'}
                            </p>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => refetch()}
                            >
                                <RotateCw className="h-4 w-4 mr-2" />
                                Try Again
                            </Button>
                        </div>
                    )}

                    {/* Stats Summary */}
                    {!isLoading && !error && (
                    <div className="grid grid-cols-4 gap-4">
                        <div className="p-4 rounded-lg border bg-card">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                                Completed
                            </div>
                            <div className="text-2xl font-bold">
                                {workflowRuns.filter(r => r.status === 'completed').length}
                            </div>
                        </div>
                        <div className="p-4 rounded-lg border bg-card">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                <PlayCircle className="h-4 w-4 text-blue-600" />
                                Running
                            </div>
                            <div className="text-2xl font-bold">
                                {workflowRuns.filter(r => r.status === 'running').length}
                            </div>
                        </div>
                        <div className="p-4 rounded-lg border bg-card">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                <XCircle className="h-4 w-4 text-red-600" />
                                Failed
                            </div>
                            <div className="text-2xl font-bold">
                                {workflowRuns.filter(r => r.status === 'failed').length}
                            </div>
                        </div>
                        <div className="p-4 rounded-lg border bg-card">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                <Clock className="h-4 w-4 text-yellow-600" />
                                Pending
                            </div>
                            <div className="text-2xl font-bold">
                                {workflowRuns.filter(r => r.status === 'pending').length}
                            </div>
                        </div>
                    </div>
                    )}

                    {/* Linear Table */}
                    <LinearTable
                        data={workflowRuns}
                        columns={columns}
                        searchFields={['workflow_name', 'triggered_by']}
                        searchPlaceholder="Search by workflow name or triggered by..."
                        itemName="workflow runs"
                    />

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between px-2">
                            <div className="text-sm text-muted-foreground">
                                Page {page} of {totalPages}
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1 || isLoading}
                                >
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages || isLoading}
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Run Detail Sidebar - TODO: Implement when Sheet component is available */}
            {/* <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
                <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
                    <SheetHeader>
                        <SheetTitle>Workflow Run Details</SheetTitle>
                        <SheetDescription>
                            Detailed information and execution history
                        </SheetDescription>
                    </SheetHeader>

                    {selectedRunId && (
                        <RunDetailView runId={selectedRunId} accountSlug={accountSlug} />
                    )}
                </SheetContent>
            </Sheet> */}
        </IQPanelView>
    );
};

// Export with permissions
export const WorkflowRunsIQView = exportWithPermissions(
    WorkflowRunsIQViewComponent,
    [PERMISSIONS.WORKFLOW.READ]
);

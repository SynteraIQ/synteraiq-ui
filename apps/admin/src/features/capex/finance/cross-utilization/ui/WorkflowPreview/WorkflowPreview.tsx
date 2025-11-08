'use client';

/**
 * Workflow Preview Component
 *
 * Displays the complete workflow preview for a cross-utilization request.
 * Shows all steps, current progress, and estimated timeline.
 */

import { AlertCircle, Clock, Info, RefreshCw } from 'lucide-react';
import { WorkflowPreviewStep } from './WorkflowPreviewStep';
import { useFetchWorkflowPreview } from '../../api/useFetchWorkflowPreview';
import { Card, Button } from '@synteraiq/design-system';

interface WorkflowPreviewProps {
  playbookSlug: string;
  requestId: string;
  autoRefresh?: boolean;
  refetchInterval?: number;
}

export const WorkflowPreview = ({
  playbookSlug,
  requestId,
  autoRefresh = false,
  refetchInterval = 30000, // 30 seconds
}: WorkflowPreviewProps) => {
  const {
    data: preview,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useFetchWorkflowPreview({
    playbookSlug,
    requestId,
    enabled: !!requestId && !!playbookSlug,
    refetchInterval: autoRefresh ? refetchInterval : undefined,
  });

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>Loading workflow preview...</span>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6">
        <div className="flex items-start gap-3 text-sm text-destructive">
          <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium mb-1">Failed to load workflow preview</p>
            <p className="text-xs text-destructive/80">{error.message}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  if (!preview || !preview.workflow_preview) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Info className="h-4 w-4" />
          <span>No workflow preview available</span>
        </div>
      </Card>
    );
  }

  const { workflow_preview, status, proposal_amount, current_step } = preview;
  const { steps, total_estimated_steps, total_steps, estimated_duration, important_notes } = workflow_preview;

  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 px-6 py-4 border-b dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Workflow Preview
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
              Track approval progress and upcoming steps
            </p>
          </div>
          <div className="text-right">
            {(total_estimated_steps || total_steps) && (
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {current_step ? `Step ${current_step} of ` : ''}
                {total_steps || total_estimated_steps} steps
              </div>
            )}
            {estimated_duration && (
              <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400 mt-1">
                <Clock className="h-3 w-3" />
                <span>{estimated_duration}</span>
              </div>
            )}
          </div>
        </div>

        {/* Status and Amount */}
        {(status || proposal_amount) && (
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-blue-100 dark:border-blue-900/50">
            {status && (
              <div className="text-xs">
                <span className="text-gray-600 dark:text-gray-400">Status: </span>
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                </span>
              </div>
            )}
            {proposal_amount && (
              <div className="text-xs">
                <span className="text-gray-600 dark:text-gray-400">Cross-Util Amount: </span>
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {proposal_amount}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Steps */}
      <div className="p-6 space-y-2">
        {steps.map((step, index) => (
          <WorkflowPreviewStep
            key={step.step_number || index}
            step={step}
            isCurrentStep={step.step_number === current_step}
          />
        ))}
      </div>

      {/* Important Notes */}
      {important_notes && important_notes.length > 0 && (
        <div className="px-6 pb-6">
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-amber-900 dark:text-amber-100 mb-2">
                  Important Notes
                </h4>
                <ul className="space-y-1.5">
                  {important_notes.map((note, idx) => (
                    <li key={idx} className="text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                      <span className="text-amber-600 dark:text-amber-400 mt-0.5">•</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Auto-refresh indicator */}
      {autoRefresh && (
        <div className="px-6 pb-4">
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500">
            <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} />
            <span>
              {isFetching ? 'Refreshing...' : `Auto-refreshes every ${refetchInterval / 1000}s`}
            </span>
          </div>
        </div>
      )}

      {/* Manual Refresh Button */}
      {!autoRefresh && (
        <div className="px-6 pb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="w-full"
          >
            {isFetching ? (
              <>
                <RefreshCw className="h-3 w-3 mr-2 animate-spin" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="h-3 w-3 mr-2" />
                Refresh Preview
              </>
            )}
          </Button>
        </div>
      )}
    </Card>
  );
};

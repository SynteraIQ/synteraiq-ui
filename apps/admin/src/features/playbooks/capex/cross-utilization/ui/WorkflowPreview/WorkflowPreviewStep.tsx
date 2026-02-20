'use client';

/**
 * Workflow Preview Step Component
 *
 * Displays a single step in the cross-utilization workflow preview.
 * Shows status, approver, and substeps if applicable.
 */

import { CheckCircle2, Circle, Clock, XCircle, User, Users, AlertCircle, ChevronDown, ChevronRight } from 'lucide-react';
import { WorkflowStep, WorkflowSubstep } from '../../api/useFetchWorkflowPreview';
import { Badge } from '@synteraiq/design-system';
import { useState } from 'react';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';
import { useAmountFieldLabels } from '@/src/hooks/useAmountFieldLabels';
import { useDateFieldLabel } from '@/src/hooks/useDateFieldLabel';
import { useTimeFieldLabel } from '@/src/hooks/useTimeFieldLabel';

interface WorkflowPreviewStepProps {
  step: WorkflowStep;
  isCurrentStep?: boolean;
}

export const WorkflowPreviewStep = ({ step, isCurrentStep }: WorkflowPreviewStepProps) => {
  const currencySymbol = useCurrencySymbol();
  const { formatAmountLabel } = useAmountFieldLabels();
  const { formatDateLabel } = useDateFieldLabel();
  const { formatTimeLabel } = useTimeFieldLabel();
  const [isExpanded, setIsExpanded] = useState(isCurrentStep || false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />;
      case 'in_progress':
        return <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400 animate-pulse" />;
      case 'skipped':
        return <XCircle className="h-5 w-5 text-gray-400 dark:text-gray-600" />;
      case 'pending':
      default:
        return <Circle className="h-5 w-5 text-gray-300 dark:text-gray-700" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      completed: 'success',
      in_progress: 'info',
      pending: 'secondary',
      skipped: 'outline',
    };

    const labels: Record<string, string> = {
      completed: 'Completed',
      in_progress: 'In Progress',
      pending: 'Not Started',
      skipped: 'Skipped',
    };

    return (
      <Badge variant={variants[status] || 'secondary'} className="text-xs">
        {labels[status] || status}
      </Badge>
    );
  };

  const hasSubsteps = step.substeps && step.substeps.length > 0;
  const canExpand = hasSubsteps || step.description || step.note;

  const formatDateValue = (iso?: string) => {
    if (!iso) return '-';
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) {
      return iso;
    }
    return parsed.toLocaleString();
  };

  const formatAmountValue = (value?: number | string) => {
    if (value === undefined || value === null || value === '') {
      return '-';
    }
    if (typeof value === 'number') {
      return `${currencySymbol}${value.toLocaleString('en-IN')}`;
    }
    return value;
  };

  return (
    <div className={`relative ${isCurrentStep ? 'bg-blue-50 dark:bg-blue-950/30' : ''} rounded-lg p-4 transition-colors`}>
      {/* Connector line to previous step */}
      {step.step_number > 1 && (
        <div className="absolute top-0 left-6 -translate-y-4 h-4 w-0.5 bg-gray-200 dark:bg-gray-800" />
      )}

      <div className="flex items-start gap-3">
        {/* Status Icon */}
        <div className="flex-shrink-0 mt-0.5">
          {getStatusIcon(step.status)}
        </div>

        {/* Step Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {step.step_number}. {step.step_name}
                </h4>
                {getStatusBadge(step.status)}
                {isCurrentStep && (
                  <Badge variant="default" className="text-xs">
                    Current
                  </Badge>
                )}
              </div>

              {/* Approver */}
              {step.approver_name && step.status !== 'skipped' && (
                <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400 mb-1">
                  <User className="h-3 w-3" />
                  <span>{step.approver_name}</span>
                  {step.approver_email && (
                    <span className="text-gray-400 dark:text-gray-600">({step.approver_email})</span>
                  )}
                </div>
              )}

              {/* Business Role */}
              {step.business_role_code && !step.approver_name && (
                <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-500 mb-1">
                  <User className="h-3 w-3" />
                  <span>Role: {step.business_role_code}</span>
                </div>
              )}

              {/* Completion Time */}
              {step.completed_at && (
                <div className="text-xs text-gray-500 dark:text-gray-500">
                  {formatDateLabel('Completed')}: {formatDateValue(step.completed_at)}
                </div>
              )}

              {/* SLA */}
              {step.sla_hours && step.status === 'pending' && (
                <div className="text-xs text-gray-500 dark:text-gray-500">
                  {formatTimeLabel('SLA')}: {step.sla_hours}h
                </div>
              )}

              {/* Progress for parallel steps */}
              {step.progress && (
                <div className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 mt-1">
                  <Users className="h-3 w-3" />
                  <span>{step.progress}</span>
                </div>
              )}
            </div>

            {/* Expand Button */}
            {canExpand && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex-shrink-0 p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
              >
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-500" />
                )}
              </button>
            )}
          </div>

          {/* Expanded Content */}
          {isExpanded && (
            <div className="mt-3 space-y-2">
              {/* Description */}
              {step.description && (
                <p className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/50 p-2 rounded">
                  {step.description}
                </p>
              )}

              {/* Note */}
              {step.note && (
                <div className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 p-2 rounded">
                  <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                  <span>{step.note}</span>
                </div>
              )}

              {/* Skip Reason */}
              {step.skip_reason && (
                <div className="text-xs text-gray-500 dark:text-gray-500 italic bg-gray-50 dark:bg-gray-900/50 p-2 rounded">
                  {step.skip_reason}
                </div>
              )}

              {/* Will Activate After */}
              {step.will_activate_after && (
                <div className="text-xs text-gray-600 dark:text-gray-400 bg-blue-50 dark:bg-blue-950/30 p-2 rounded">
                  {formatDateLabel('Activates After')}: {formatDateValue(step.will_activate_after)}
                </div>
              )}

              {/* Substeps */}
              {hasSubsteps && (
                <div className="space-y-1.5 pl-4 border-l-2 border-gray-200 dark:border-gray-800">
                  {step.substeps!.map((substep, idx) => (
                    <div
                      key={substep.step_id || idx}
                      className="text-xs bg-white dark:bg-gray-900 p-2 rounded border border-gray-200 dark:border-gray-800"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5 font-medium">
                          <User className="h-3 w-3 text-gray-500" />
                          <span>{substep.approver_name || 'TBD'}</span>
                        </div>
                        {substep.status && (
                          <Badge variant={substep.status === 'approved' ? 'success' : 'secondary'} className="text-[10px]">
                            {substep.status}
                          </Badge>
                        )}
                      </div>
                      {substep.amount && (
                        <div className="text-gray-600 dark:text-gray-400">
                          {formatAmountLabel('Amount')}: {formatAmountValue(substep.amount)}
                        </div>
                      )}
                      {substep.projects && substep.projects.length > 0 && (
                        <div className="text-gray-500 dark:text-gray-500 mt-0.5">
                          Projects: {substep.projects.join(', ')}
                        </div>
                      )}
                      {substep.description && (
                        <div className="text-gray-500 dark:text-gray-500 mt-0.5">
                          {substep.description}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Conditional Info */}
              {step.conditional && step.condition && (
                <div className="text-xs text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/30 p-2 rounded">
                  <span className="font-medium">Conditional:</span> {step.condition}
                </div>
              )}

              {/* Shortfall */}
              {step.shortfall_to_cover && (
                <div className="text-xs text-orange-700 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/30 p-2 rounded">
                  Shortfall to cover: {step.shortfall_to_cover}
                </div>
              )}

              {/* Parallel Execution Badge */}
              {step.parallel_execution && (
                <div className="inline-flex items-center gap-1.5 text-xs text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 px-2 py-1 rounded">
                  <Users className="h-3 w-3" />
                  <span>Parallel Execution</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import { memo } from 'react';
import {
    BaseEdge,
    EdgeLabelRenderer,
    getBezierPath,
    type EdgeProps,
} from '@xyflow/react';
import { EdgeExecutionIndicator } from '../ui/EdgeExecutionIndicator/EdgeExecutionIndicator';
import {
    getExecutionEdgeColor,
    getExecutionEdgeStrokeWidth,
    getExecutionEdgeDashArray,
    shouldAnimateEdge,
} from '../utils/execution-utils';

/**
 * ExecutionEdge - A custom edge that visualizes workflow execution flow
 *
 * Features:
 * - Color-coded based on execution status (green=completed, blue=running, red=failed, gray=pending)
 * - Animated flow for completed and running states
 * - Dashed line for pending states
 * - Status indicator icon at midpoint
 * - Dynamic stroke width
 *
 * @example
 * ```tsx
 * const edgeTypes = {
 *   execution: ExecutionEdge
 * };
 *
 * const edge = {
 *   id: 'e1-2',
 *   source: '1',
 *   target: '2',
 *   type: 'execution',
 *   data: {
 *     executionStatus: WorkflowStatus.RUNNING
 *   }
 * };
 * ```
 */
export const ExecutionEdge = memo(({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
}: EdgeProps) => {
    const executionStatus = (data as any)?.executionStatus;

    // Calculate edge path and label position
    const [edgePath, labelX, labelY] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    // Get execution-based styling
    const strokeColor = getExecutionEdgeColor(executionStatus);
    const strokeWidth = getExecutionEdgeStrokeWidth(executionStatus);
    const strokeDasharray = getExecutionEdgeDashArray(executionStatus);
    const animated = shouldAnimateEdge(executionStatus);

    return (
        <>
            {/* Main edge path */}
            <BaseEdge
                id={id}
                path={edgePath}
                style={{
                    stroke: strokeColor,
                    strokeWidth,
                    strokeDasharray,
                }}
            />

            {/* Animated SVG element for completed/running states */}
            {animated && (
                <svg>
                    <circle r="3" fill={strokeColor}>
                        <animateMotion
                            dur="2s"
                            repeatCount="indefinite"
                            path={edgePath}
                        />
                    </circle>
                </svg>
            )}

            {/* Status indicator at edge midpoint */}
            <EdgeLabelRenderer>
                <EdgeExecutionIndicator
                    status={executionStatus}
                    x={labelX}
                    y={labelY}
                />
            </EdgeLabelRenderer>
        </>
    );
});

ExecutionEdge.displayName = 'ExecutionEdge';

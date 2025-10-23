import { memo } from 'react';
import {
    BaseEdge,
    EdgeLabelRenderer,
    getBezierPath,
    type EdgeProps,
    useReactFlow,
} from '@xyflow/react';
import { AddNodeButton } from '../ui/AddNodeButton/AddNodeButton';
import { useNodeCreation } from '../hooks/use-node-creation';
import { useWorkflowSchemaStore } from '../model/use-workflow-schema-store';
import { NodeType } from '../model/workflow-schema.types';

/**
 * CustomButtonEdge - A custom edge with a plus button for adding nodes
 *
 * Features:
 * - Renders a standard Bezier edge path
 * - Shows a plus button at the edge midpoint
 * - Opens NodeCatalogue popover to select node type
 * - Automatically inserts node between connected nodes
 */
export const CustomButtonEdge = memo(({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    source,
    sourceHandleId,
    data,
}: EdgeProps) => {
    const { getNode } = useReactFlow();
    const schema = useWorkflowSchemaStore(state => state.schema);

    // Get the source node to find its handles
    const sourceNode = getNode(source);

    // Find the source handle configuration from schema
    const sourceNodeType = sourceNode?.type as NodeType | undefined;
    const sourceHandles = (sourceNodeType && schema?.nodeSchemas[sourceNodeType as NodeType])
        ? schema.nodeSchemas[sourceNodeType as NodeType]?.handles
        : [];
    const sourceHandle = sourceHandles?.find((h: { id: string | null | undefined }) => h.id === sourceHandleId);

    // Use node creation hook
    const { createNode } = useNodeCreation(source, sourceHandleId || '');

    // Calculate edge path and label position
    const [edgePath, labelX, labelY] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    return (
        <>
            <BaseEdge id={id} path={edgePath} />
            <EdgeLabelRenderer>
                <div
                    style={{
                        position: 'absolute',
                        zIndex: 1000,
                        transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                        pointerEvents: 'all',
                    }}
                    className="nodrag nopan"
                >
                    <AddNodeButton
                        allowedNodeTypes={sourceHandle?.connection?.allowedNodeTypes}
                        blockedNodeTypes={sourceHandle?.connection?.blockedNodeTypes}
                        onNodeSelect={createNode}
                    />
                </div>
            </EdgeLabelRenderer>
        </>
    );
});

CustomButtonEdge.displayName = 'CustomButtonEdge';

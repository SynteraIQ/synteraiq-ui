import { memo, useState } from 'react';
import {
    BaseEdge,
    EdgeLabelRenderer,
    getBezierPath,
    type EdgeProps,
    useReactFlow,
} from '@xyflow/react';
import { Plus } from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import { NodeCatalogue } from '../ui/NodeCatalogue/NodeCatalogue';
import { useNodeCreation } from '../hooks/use-node-creation';
import { useWorkflowSchemaStore } from '../model/use-workflow-schema-store';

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
    const sourceNodeType = sourceNode?.type;
    const sourceHandles = sourceNodeType
        ? schema?.nodeSchemas[sourceNodeType]?.handles
        : [];
    const sourceHandle = sourceHandles?.find(h => h.id === sourceHandleId);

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
                        transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                        pointerEvents: 'all',
                    }}
                    className="nodrag nopan"
                >
                    <NodeCatalogue
                        allowedNodeTypes={sourceHandle?.connection?.allowedNodeTypes}
                        blockedNodeTypes={sourceHandle?.connection?.blockedNodeTypes}
                        onNodeSelect={createNode}
                    >
                        <Button
                            size="icon"
                            variant="secondary"
                            className="h-8 w-8 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 bg-white border-2 border-gray-300 hover:border-primary hover:bg-primary/5"
                        >
                            <Plus className="h-4 w-4 text-gray-700" />
                        </Button>
                    </NodeCatalogue>
                </div>
            </EdgeLabelRenderer>
        </>
    );
});

CustomButtonEdge.displayName = 'CustomButtonEdge';

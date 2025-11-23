import { memo, useMemo, useCallback } from 'react';
import {
    BaseEdge,
    EdgeLabelRenderer,
    getBezierPath,
    type EdgeProps,
    useReactFlow,
    useNodes,
} from '@xyflow/react';
import { AddNodeButton } from '../ui/AddNodeButton/AddNodeButton';
import { useWorkflowSchemaContext } from '../providers/use-workflow-schema-context';

/**
 * CustomButtonEdge - A custom edge with a plus button for adding nodes
 *
 * Features:
 * - Renders a standard Bezier edge path
 * - Shows a plus button at the edge midpoint
 * - Opens the Step Palette with filtering to select node type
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
    const { schema, getHandlesForNode, addNode, openConditionalPanel } = useWorkflowSchemaContext();
    const nodes = useNodes();

    // Get the source node to find its handles
    const sourceNode = getNode(source);

    // Find the source handle configuration from schema using generated handles
    const sourceNodeType = sourceNode?.type;
    const sourceHandles = sourceNodeType ? getHandlesForNode(sourceNodeType) : [];
    const sourceHandle = sourceHandles?.find((h) => h.id === sourceHandleId);

    // Get parent's blocked children types if the source node is inside a parent
    const parentBlockedTypes = useMemo(() => {
        if (!sourceNode?.parentId) return [];
        const parentNode = nodes.find(n => n.id === sourceNode.parentId);
        if (!parentNode || !parentNode.data?.nodeType) return [];
        const parentNodeType = String(parentNode.data.nodeType);
        const parentSchema = schema?.nodeSchemas[parentNodeType];
        return parentSchema?.constraints?.blockedChildrenTypes || [];
    }, [sourceNode, nodes, schema]);

    // Check if adding nodes is allowed
    const globalCanAdd = schema?.constraints?.canAdd ?? true; // default true
    const nodeCanAdd = sourceNodeType && schema?.nodeSchemas[sourceNodeType]
        ? schema.nodeSchemas[sourceNodeType]?.constraints?.canAdd ?? globalCanAdd
        : globalCanAdd;
    const canAddNode = nodeCanAdd;

    // Create node using context method
    const createNode = useCallback((nodeType: string, initialData?: Record<string, unknown>) => {
        if (!sourceHandleId) {
            console.error('[CustomButtonEdge] No source handle ID');
            return;
        }
        addNode(nodeType, {
            sourceNodeId: source,
            sourceHandleId: sourceHandleId,
            parallelBranch: true,  // Create parallel branch, not series insertion
            initialData,
        });
    }, [source, sourceHandleId, addNode]);

    // Determine if this is a conditional edge (True/False)
    const isConditionalEdge = sourceHandleId?.includes('-true') || sourceHandleId?.includes('-false');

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
            <BaseEdge 
                id={id} 
                path={edgePath}
            />
            {canAddNode && !isConditionalEdge && (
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
                            blockedNodeTypes={[
                                ...(sourceHandle?.connection?.blockedNodeTypes || []),
                                ...parentBlockedTypes
                            ]}
                            onNodeSelect={createNode}
                            closeOnSelect={true}
                            blockedNodeCategories={['Triggers']}
                        />
                    </div>
                </EdgeLabelRenderer>
            )}
        </>
    );
});

CustomButtonEdge.displayName = 'CustomButtonEdge';

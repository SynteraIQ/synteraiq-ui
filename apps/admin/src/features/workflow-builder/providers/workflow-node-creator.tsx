'use client';
import { useEffect, type ReactNode } from 'react';
import { useReactFlow, type Node, type Edge } from '@xyflow/react';
import { useWorkflowSchemaContext } from './use-workflow-schema-context';
import type { AddNodeOptions, AddGroupOptions } from './workflow-schema-provider';
import { NodeType } from '../model/workflow-schema.types';
import { applySchemaConstraints } from '../model/schema-parser';
import {
    calculateNodePosition,
    createNodeWithConstraints,
    generateNodeId,
    recalculateLayout,
} from '../utils/workflow-utils';
import {
    calculateRequiredGroupWidth,
    calculateRequiredGroupHeight,
    getGroupLayoutConfig,
    getChildNodes,
    updateGroupDimensionsAndCenter,
} from '../nodes/groups/group-node.utils';

interface WorkflowNodeCreatorProps {
    children: ReactNode;
}

/**
 * WorkflowNodeCreator - Injects ReactFlow-based node creation implementations into context
 * 
 * This component must be a child of both ReactFlowProvider and WorkflowSchemaProvider.
 * It uses ReactFlow hooks to implement the addNode and addGroup methods.
 */
export function WorkflowNodeCreator({ children }: WorkflowNodeCreatorProps) {
    const { setNodes, setEdges, getNode, getNodes, getEdges } = useReactFlow();
    const {
        schema,
        getDefaultData,
        getDisplayInfo,
        getHandlesForNode,
        setPendingZoomNodeId,
        setAddNode,
        setAddGroup,
        layoutDirection,
    } = useWorkflowSchemaContext();

    // Inject addNode implementation
    useEffect(() => {
        /**
         * Helper: Reconnects edges when inserting a node between existing connections
         */
        function reconnectEdgesForInsertedNode(
            edges: Edge[],
            sourceNodeId: string,
            sourceHandleId: string,
            newNodeId: string,
            newNodeSourceHandle: string | undefined,
            newNodeTargetHandle: string | undefined
        ): Edge[] {
            const existingEdge = edges.find(
                (e) => e.source === sourceNodeId &&
                    (e.sourceHandle === sourceHandleId || !e.sourceHandle)
            );

            if (!existingEdge || !newNodeSourceHandle) {
                return edges;
            }

            const filteredEdges = edges.filter((e) => e.id !== existingEdge.id);

            return [
                ...filteredEdges,
                {
                    id: `e-${sourceNodeId}-${sourceHandleId}-${newNodeId}`,
                    source: sourceNodeId,
                    sourceHandle: sourceHandleId,
                    target: newNodeId,
                    targetHandle: newNodeTargetHandle,
                    type: 'buttonEdge',
                },
                {
                    id: `e-${newNodeId}-${existingEdge.target}`,
                    source: newNodeId,
                    sourceHandle: newNodeSourceHandle,
                    target: existingEdge.target,
                    targetHandle: existingEdge.targetHandle,
                    type: 'buttonEdge',
                },
            ];
        }

        /**
         * Helper: Add node via edge connection
         */
        function addNodeViaEdge(nodeType: NodeType, options: AddNodeOptions) {
            if (!options.sourceNodeId || !options.sourceHandleId) {
                console.error('[addNodeViaEdge] sourceNodeId and sourceHandleId are required');
                return;
            }

            const sourceNode = getNode(options.sourceNodeId);
            if (!sourceNode) {
                console.error('[addNodeViaEdge] Source node not found:', options.sourceNodeId);
                return;
            }

            // Calculate position
            const newPosition = options.position || calculateNodePosition(sourceNode, nodeType, schema);

            // Get data from store
            const defaultData = getDefaultData(nodeType) || {};
            const displayInfo = getDisplayInfo(nodeType);

            const data = {
                ...defaultData,
                ...(options.initialData || {}),
                label: options.initialData?.label || defaultData.label || displayInfo?.label || nodeType,
                nodeType,
            };

            // Create new node with constraints applied
            let constrainedNode = createNodeWithConstraints(
                nodeType,
                newPosition,
                data,
                schema
            );

            // Inherit parentId from source if source is in a group
            if (sourceNode.parentId) {
                constrainedNode = {
                    ...constrainedNode,
                    parentId: sourceNode.parentId,
                };
            }

            // Get handles for new node
            const newNodeHandles = getHandlesForNode(nodeType);
            const firstTargetHandle = newNodeHandles.find((h) => h.type === 'target');
            const firstSourceHandle = newNodeHandles.find((h) => h.type === 'source');

            if (firstTargetHandle) {
                // Update edges first
                setEdges((edges) => {
                    const updatedEdges = reconnectEdgesForInsertedNode(
                        edges,
                        options.sourceNodeId!,
                        options.sourceHandleId!,
                        constrainedNode.id,
                        firstSourceHandle?.id,
                        firstTargetHandle.id
                    );

                    if (updatedEdges.length !== edges.length) {
                        // Edges were reconnected
                        setNodes((currentNodes) => {
                            const nodesWithNew = [...currentNodes, constrainedNode];
                            return recalculateLayout(nodesWithNew, updatedEdges, schema, layoutDirection, constrainedNode.id);
                        });
                        return updatedEdges;
                    }

                    // No reconnection needed, just add edge
                    const newEdge = {
                        id: `e-${options.sourceNodeId}-${options.sourceHandleId}-${constrainedNode.id}`,
                        source: options.sourceNodeId!,
                        sourceHandle: options.sourceHandleId!,
                        target: constrainedNode.id,
                        targetHandle: firstTargetHandle.id,
                        type: 'buttonEdge',
                    };

                    const edgesWithNew = [...edges, newEdge];

                    setNodes((nodes) => {
                        const nodesWithNew = [...nodes, constrainedNode];
                        return recalculateLayout(nodesWithNew, edgesWithNew, schema, layoutDirection, constrainedNode.id);
                    });

                    return edgesWithNew;
                });
            } else {
                // No target handle, just add the node
                setNodes((nodes) => {
                    const nodesWithNew = [...nodes, constrainedNode];
                    const edges = getEdges();
                    return recalculateLayout(nodesWithNew, edges, schema, layoutDirection, constrainedNode.id);
                });
            }

            // Request zoom to the newly created node
            console.log(`[addNodeViaEdge] Setting pending zoom node: ${constrainedNode.id}`);
            setPendingZoomNodeId(constrainedNode.id);
        }

        /**
         * Helper: Add node as first child in group
         */
        function addNodeAsFirstChild(nodeType: NodeType, options: AddNodeOptions) {
            if (!options.parentId) {
                console.error('[addNodeAsFirstChild] parentId is required');
                return;
            }

            const nodes = getNodes();
            const edges = getEdges();

            // Find parent node
            const parentNode = nodes.find(node => node.id === options.parentId);
            if (!parentNode) {
                console.error('[addNodeAsFirstChild] Parent node not found:', options.parentId);
                return;
            }

            // Get existing children
            const existingChildren = getChildNodes(options.parentId, nodes);

            // Calculate new node position within parent
            const { paddingX, paddingY, spacingX, headerHeight } = getGroupLayoutConfig(schema);

            const yPosition = headerHeight + paddingY;

            let newPosition: { x: number; y: number };
            if (existingChildren.length === 0) {
                // First child - position at padding offset
                newPosition = {
                    x: paddingX,
                    y: yPosition,
                };
            } else {
                // Subsequent child - position to the right of rightmost child
                const rightmostChild = existingChildren.reduce((rightmost, child) => {
                    return child.position.x > rightmost.position.x ? child : rightmost;
                }, existingChildren[0]);

                const rightmostWidth = rightmostChild.measured?.width ?? rightmostChild.width ?? 300;

                newPosition = {
                    x: rightmostChild.position.x + rightmostWidth + spacingX,
                    y: yPosition,
                };
            }

            // Get default data and display info from schema
            const defaultData = getDefaultData(nodeType) || {};
            const displayInfo = getDisplayInfo(nodeType);

            const data = {
                ...defaultData,
                ...(options.initialData || {}),
                label: options.initialData?.label || defaultData.label || displayInfo?.label || nodeType,
                nodeType,
            };

            // Create new node with parentId
            const nodeId = generateNodeId(nodeType);

            const newNode: Node = {
                id: nodeId,
                type: nodeType,
                position: newPosition,
                data,
                parentId: options.parentId,
            };

            // Apply schema constraints (only if schema is available)
            if (!schema) {
                setNodes((nodes) => [...nodes, newNode]);
                setPendingZoomNodeId(newNode.id);
                return;
            }
            
            const constrainedNodes = applySchemaConstraints([newNode], schema);
            const constrainedNode = constrainedNodes[0];

            // Add new node to nodes array
            const updatedNodes = [...nodes, constrainedNode];

            // Calculate new group dimensions (only if schema is available)
            if (!schema) {
                setNodes(updatedNodes);
                setPendingZoomNodeId(constrainedNode.id);
                return;
            }

            const newWidth = calculateRequiredGroupWidth(options.parentId, updatedNodes, edges, schema);
            const newHeight = calculateRequiredGroupHeight(options.parentId, updatedNodes, edges, schema);

            // Update parent node's dimensions and center it
            const updatedNodesWithResize = updatedNodes.map(node => {
                if (node.id === options.parentId) {
                    return updateGroupDimensionsAndCenter(node, newWidth, newHeight);
                }
                return node;
            });

            // Update nodes in ReactFlow
            setNodes(updatedNodesWithResize);

            // Request zoom to the newly created node
            console.log(`[addNodeAsFirstChild] Setting pending zoom node: ${constrainedNode.id}`);
            setPendingZoomNodeId(constrainedNode.id);
        }

        /**
         * Helper: Add standalone node (no connections)
         */
        function addStandaloneNode(nodeType: NodeType, options: AddNodeOptions) {
            const defaultData = getDefaultData(nodeType) || {};
            const displayInfo = getDisplayInfo(nodeType);

            const data = {
                ...defaultData,
                ...(options.initialData || {}),
                label: options.initialData?.label || defaultData.label || displayInfo?.label || nodeType,
                nodeType,
            };

            const position = options.position || { x: 400, y: 300 };

            const constrainedNode = createNodeWithConstraints(
                nodeType,
                position,
                data,
                schema
            );

            setNodes((nodes) => [...nodes, constrainedNode]);

            // Request zoom
            console.log(`[addStandaloneNode] Setting pending zoom node: ${constrainedNode.id}`);
            setPendingZoomNodeId(constrainedNode.id);
        }

        /**
         * Main addNode implementation with smart branching
         */
        function addNodeImplementation(nodeType: NodeType, options?: AddNodeOptions) {
            console.log('[addNode] Called with', { nodeType, options });

            // Case 1: Edge-based addition (sourceNodeId provided)
            if (options?.sourceNodeId) {
                return addNodeViaEdge(nodeType, options);
            }

            // Case 2: Parent-based addition (parentId provided, no source)
            if (options?.parentId) {
                return addNodeAsFirstChild(nodeType, options);
            }

            // Case 3: Standalone node (no connection)
            return addStandaloneNode(nodeType, options || {});
        }

        setAddNode(addNodeImplementation);
    }, [
        setNodes,
        setEdges,
        getNode,
        getNodes,
        getEdges,
        schema,
        getDefaultData,
        getDisplayInfo,
        getHandlesForNode,
        setPendingZoomNodeId,
        setAddNode,
        layoutDirection,
    ]);

    // Inject addGroup implementation
    useEffect(() => {
        function addGroupImplementation(options?: AddGroupOptions) {
            console.log('[addGroup] Called with', options);

            // Get default dimensions for empty group from schema
            const defaultGroupSize = schema?.layout?.defaultGroupSize ?? { width: 600, height: 300 };

            // Prepare initial data with label
            const initialData: Record<string, unknown> = {
                label: options?.label || 'Group',
            };

            // If sourceNodeId provided, use addNode to connect it
            if (options?.sourceNodeId && options?.sourceHandleId) {
                const addNodeOptions: AddNodeOptions = {
                    sourceNodeId: options.sourceNodeId,
                    sourceHandleId: options.sourceHandleId,
                    position: options.position,
                    initialData,
                };

                // Create the group node
                const defaultData = getDefaultData('group') || {};
                const displayInfo = getDisplayInfo('group');

                const data = {
                    ...defaultData,
                    ...initialData,
                    label: initialData.label || defaultData.label || displayInfo?.label || 'Group',
                    nodeType: 'group',
                };

                const position = options.position || calculateNodePosition(
                    getNode(options.sourceNodeId)!,
                    'group',
                    schema
                );

                let constrainedNode = createNodeWithConstraints(
                    'group',
                    position,
                    data,
                    schema
                );

                // Set initial dimensions
                constrainedNode = {
                    ...constrainedNode,
                    style: {
                        ...constrainedNode.style,
                        width: defaultGroupSize.width,
                        height: defaultGroupSize.height,
                    },
                };

                // Inherit parentId from source if applicable
                const sourceNode = getNode(options.sourceNodeId);
                if (sourceNode?.parentId) {
                    constrainedNode = {
                        ...constrainedNode,
                        parentId: sourceNode.parentId,
                    };
                }

                // Get handles
                const newNodeHandles = getHandlesForNode('group');
                const firstTargetHandle = newNodeHandles.find((h) => h.type === 'target');

                if (firstTargetHandle) {
                    const newEdge = {
                        id: `e-${options.sourceNodeId}-${options.sourceHandleId}-${constrainedNode.id}`,
                        source: options.sourceNodeId,
                        sourceHandle: options.sourceHandleId,
                        target: constrainedNode.id,
                        targetHandle: firstTargetHandle.id,
                        type: 'buttonEdge',
                    };

                    setEdges((edges) => [...edges, newEdge]);
                }

                setNodes((nodes) => {
                    const nodesWithNew = [...nodes, constrainedNode];
                    const edges = getEdges();
                    return recalculateLayout(nodesWithNew, edges, schema, layoutDirection, constrainedNode.id);
                });

                setPendingZoomNodeId(constrainedNode.id);
            } else {
                // Standalone group
                const defaultData = getDefaultData('group') || {};
                const displayInfo = getDisplayInfo('group');

                const data = {
                    ...defaultData,
                    ...initialData,
                    label: initialData.label || defaultData.label || displayInfo?.label || 'Group',
                    nodeType: 'group',
                };

                const position = options?.position || { x: 400, y: 300 };

                let constrainedNode = createNodeWithConstraints(
                    'group',
                    position,
                    data,
                    schema
                );

                // Set initial dimensions
                constrainedNode = {
                    ...constrainedNode,
                    style: {
                        ...constrainedNode.style,
                        width: defaultGroupSize.width,
                        height: defaultGroupSize.height,
                    },
                };

                setNodes((nodes) => [...nodes, constrainedNode]);

                setPendingZoomNodeId(constrainedNode.id);
            }
        }

        setAddGroup(addGroupImplementation);
    }, [
        setNodes,
        setEdges,
        getNode,
        getNodes,
        getEdges,
        schema,
        getDefaultData,
        getDisplayInfo,
        getHandlesForNode,
        setPendingZoomNodeId,
        setAddGroup,
        layoutDirection,
    ]);

    return <>{children}</>;
}


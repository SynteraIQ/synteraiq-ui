import { useCallback } from 'react';
import { Connection, Edge, useReactFlow } from '@xyflow/react';

/**
 * Custom hook for validating connections between nodes in the workflow builder
 *
 * Validation Rules:
 * 1. One incoming connection per node - Each node can only have one incoming edge
 * 2. Parent boundary enforcement - Child nodes can only connect to siblings within the same parent
 *
 * @returns Object containing the isValidConnection callback function
 *
 * @example
 * ```tsx
 * function Flow() {
 *   const { isValidConnection } = useConnectionValidation();
 *
 *   return (
 *     <ReactFlow
 *       isValidConnection={isValidConnection}
 *       // ... other props
 *     />
 *   );
 * }
 * ```
 */
export const useConnectionValidation = () => {
  const { getNodes, getEdges } = useReactFlow();

  /**
   * Validates if a new connection should be allowed
   *
   * @param connection - The proposed connection or edge containing source and target node IDs
   * @returns true if the connection is valid, false otherwise
   */
  const isValidConnection = useCallback(
    (connection: Edge | Connection) => {
      const nodes = getNodes();
      const edges = getEdges();

      // Find the source and target nodes
      const sourceNode = nodes.find((n) => n.id === connection.source);
      const targetNode = nodes.find((n) => n.id === connection.target);

      // Safety check: both nodes must exist
      if (!sourceNode || !targetNode) {
        return false;
      }

      // Rule 1: Only allow one incoming connection per node
      // Count existing incoming connections to the target node
      const targetIncomingCount = edges.filter(
        (edge) => edge.target === connection.target
      ).length;

      if (targetIncomingCount >= 1) {
        console.log('Connection rejected: Target node already has an incoming connection');
        return false;
      }

      // Rule 2: Parent boundary enforcement
      // If source node has a parent, target must have the same parent
      if (sourceNode.parentId && sourceNode.parentId !== targetNode.parentId) {
        console.log('Connection rejected: Source node cannot connect outside its parent');
        return false;
      }

      // If target node has a parent, source must have the same parent
      if (targetNode.parentId && targetNode.parentId !== sourceNode.parentId) {
        console.log('Connection rejected: Target node cannot receive connections from outside its parent');
        return false;
      }

      // If both nodes have parents, they must be the same parent
      // (This is redundant with the above checks, but included for clarity)
      if (
        sourceNode.parentId &&
        targetNode.parentId &&
        sourceNode.parentId !== targetNode.parentId
      ) {
        console.log('Connection rejected: Nodes must be in the same parent group');
        return false;
      }

      // All validation rules passed
      return true;
    },
    [getNodes, getEdges]
  );

  return { isValidConnection };
};

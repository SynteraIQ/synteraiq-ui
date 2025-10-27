import { useState, useCallback, useRef, useEffect } from 'react';
import { Node, Edge } from '@xyflow/react';

interface WorkflowSnapshot {
    nodes: Node[];
    edges: Edge[];
}

interface UseWorkflowHistoryOptions {
    maxHistorySize?: number;
    debounceMs?: number;
}

/**
 * Hook for managing undo/redo history for workflow changes
 *
 * Features:
 * - Tracks history of nodes and edges changes
 * - Provides undo/redo functionality
 * - Debounces history snapshots to avoid excessive memory usage
 * - Limits history size to prevent memory issues
 *
 * @param initialNodes - Initial nodes state
 * @param initialEdges - Initial edges state
 * @param options - Configuration options
 *
 * @example
 * ```tsx
 * const {
 *   canUndo,
 *   canRedo,
 *   undo,
 *   redo,
 *   takeSnapshot
 * } = useWorkflowHistory(nodes, edges);
 *
 * // Take snapshot after user action
 * const handleNodeDelete = () => {
 *   deleteNode();
 *   takeSnapshot(updatedNodes, updatedEdges);
 * };
 * ```
 */
export function useWorkflowHistory(
    initialNodes: Node[],
    initialEdges: Edge[],
    options: UseWorkflowHistoryOptions = {}
) {
    const {
        maxHistorySize = 50,
        debounceMs = 500,
    } = options;

    // History stacks
    const [past, setPast] = useState<WorkflowSnapshot[]>([]);
    const [future, setFuture] = useState<WorkflowSnapshot[]>([]);

    // Debounce timer ref
    const debounceTimer = useRef<NodeJS.Timeout | null>(null);
    const lastSnapshot = useRef<WorkflowSnapshot>({
        nodes: initialNodes,
        edges: initialEdges,
    });

    /**
     * Check if two snapshots are different
     */
    const isDifferent = useCallback((a: WorkflowSnapshot, b: WorkflowSnapshot): boolean => {
        return JSON.stringify(a) !== JSON.stringify(b);
    }, []);

    /**
     * Take a snapshot of current workflow state
     * Debounced to avoid excessive history entries
     */
    const takeSnapshot = useCallback((nodes: Node[], edges: Edge[]) => {
        // Clear existing timer
        if (debounceTimer.current) {
            clearTimeout(debounceTimer.current);
        }

        // Set new timer
        debounceTimer.current = setTimeout(() => {
            const newSnapshot: WorkflowSnapshot = {
                nodes: JSON.parse(JSON.stringify(nodes)),
                edges: JSON.parse(JSON.stringify(edges)),
            };

            // Only add to history if different from last snapshot
            if (isDifferent(newSnapshot, lastSnapshot.current)) {
                setPast((prevPast) => {
                    const newPast = [...prevPast, lastSnapshot.current];
                    // Limit history size
                    if (newPast.length > maxHistorySize) {
                        newPast.shift();
                    }
                    return newPast;
                });

                // Clear future when new action is taken
                setFuture([]);

                // Update last snapshot
                lastSnapshot.current = newSnapshot;
            }
        }, debounceMs);
    }, [debounceMs, isDifferent, maxHistorySize]);

    /**
     * Undo last action
     */
    const undo = useCallback((): WorkflowSnapshot | null => {
        if (past.length === 0) return null;

        const newPast = [...past];
        const previousState = newPast.pop()!;

        // Add current state to future
        setFuture((prevFuture) => [...prevFuture, lastSnapshot.current]);
        setPast(newPast);

        // Update last snapshot
        lastSnapshot.current = previousState;

        return previousState;
    }, [past]);

    /**
     * Redo last undone action
     */
    const redo = useCallback((): WorkflowSnapshot | null => {
        if (future.length === 0) return null;

        const newFuture = [...future];
        const nextState = newFuture.pop()!;

        // Add current state to past
        setPast((prevPast) => [...prevPast, lastSnapshot.current]);
        setFuture(newFuture);

        // Update last snapshot
        lastSnapshot.current = nextState;

        return nextState;
    }, [future]);

    /**
     * Clear all history
     */
    const clearHistory = useCallback(() => {
        setPast([]);
        setFuture([]);
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (debounceTimer.current) {
                clearTimeout(debounceTimer.current);
            }
        };
    }, []);

    return {
        canUndo: past.length > 0,
        canRedo: future.length > 0,
        undo,
        redo,
        takeSnapshot,
        clearHistory,
    };
}

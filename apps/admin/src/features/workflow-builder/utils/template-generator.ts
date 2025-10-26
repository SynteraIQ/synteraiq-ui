import type { Node, Edge } from '@xyflow/react';

/**
 * Creates an empty workflow template with Start and End nodes
 * Users build their workflow by adding steps between them
 */
export function createEmptyTemplate(): { nodes: Node[]; edges: Edge[] } {
    return {
        nodes: [
            {
                id: 'start-1',
                type: 'start',
                position: { x: 400, y: 100 },
                data: {
                    nodeType: 'start',
                    label: 'Start',
                },
            },
            {
                id: 'end-1',
                type: 'end',
                position: { x: 400, y: 400 },
                data: {
                    nodeType: 'end',
                    label: 'End',
                },
            },
        ],
        edges: [
            {
                id: 'start-1-end-1',
                source: 'start-1',
                target: 'end-1',
                type: 'buttonEdge',
                sourceHandle: 'start-source',
                targetHandle: 'end-target',
            },
        ],
    };
}

/**
 * Creates a new node for a given step type
 * Used when adding steps from the Step Palette
 */
export function createNodeFromStepType(
    stepType: string,
    position: { x: number; y: number } = { x: 400, y: 300 }
): Node {
    const nodeId = `${stepType}-${Date.now()}`;

    return {
        id: nodeId,
        type: stepType,
        position,
        data: {
            nodeType: stepType,
            label: getDefaultLabelForStepType(stepType),
        },
    };
}

/**
 * Get default label for a step type
 */
function getDefaultLabelForStepType(stepType: string): string {
    const labels: Record<string, string> = {
        start: 'Start',
        end: 'End',
        sequential: 'Sequential Group',
        parallel: 'Parallel Group',
        role: 'Role Approval',
        approval: 'Approval',
        autoApproval: 'Auto Approval',
        emailNotification: 'Email Notification',
        conditional: 'Conditional',
    };

    return labels[stepType] || stepType;
}

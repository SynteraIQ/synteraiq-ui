import type { Node, Edge } from '@xyflow/react';

/**
 * Creates an empty workflow template with a Start node
 * Users build their workflow by adding steps after the start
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
        ],
        edges: [],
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
        group: 'Group',
        approval: 'Approval',
        autoApproval: 'Auto Approval',
        emailNotification: 'Email Notification',
        conditional: 'Conditional',
    };

    return labels[stepType] || stepType;
}

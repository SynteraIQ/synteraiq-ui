import { Node } from '@xyflow/react';

/**
 * Data structure for the Test node
 */
export interface TestNodeData {
    /** The label displayed on the node */
    label: string;

    /** Optional description for the node */
    description?: string;

    /** Priority level (1-10) */
    priority: number;

    /** Whether the node is active */
    isActive: boolean;

    /** Contact email */
    email: string;
}

/**
 * Props passed to the TestNode component
 */
export type TestNodeProps = {
    /** Node data containing field values */
    data: TestNodeData;

    /** Unique node ID */
    id: string;
};

/**
 * Complete Test node type for React Flow
 */
export type TestNode = Node<TestNodeData, 'test'>;


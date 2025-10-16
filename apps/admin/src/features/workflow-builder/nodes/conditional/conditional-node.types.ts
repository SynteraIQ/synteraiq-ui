import { Node, NodeProps } from '@xyflow/react';

/**
 * Data stored in the ConditionalNode
 */
export interface ConditionalNodeData {
  /**
   * The label/title of the conditional node
   */
  label: string;

  /**
   * The field to evaluate (e.g., "amount", "status", "approver")
   */
  field: string;

  /**
   * The comparison operator
   */
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'greater_than_or_equal' | 'less_than_or_equal' | 'contains' | 'not_contains';

  /**
   * The value to compare against
   */
  value: string | number;

  /**
   * Optional description of the condition
   */
  description?: string;
}

/**
 * Type definition for the ConditionalNode
 */
export type ConditionalNode = Node<ConditionalNodeData, 'conditional'>;

/**
 * Props for the ConditionalNode component
 */
export type ConditionalNodeProps = NodeProps<ConditionalNode>;

/**
 * Operator display labels
 */
export const OPERATOR_LABELS: Record<ConditionalNodeData['operator'], string> = {
  equals: '=',
  not_equals: '≠',
  greater_than: '>',
  less_than: '<',
  greater_than_or_equal: '≥',
  less_than_or_equal: '≤',
  contains: 'contains',
  not_contains: 'not contains',
};

/**
 * Operator options for the form
 */
export const OPERATOR_OPTIONS = [
  { value: 'equals', label: 'Equals (=)' },
  { value: 'not_equals', label: 'Not Equals (≠)' },
  { value: 'greater_than', label: 'Greater Than (>)' },
  { value: 'less_than', label: 'Less Than (<)' },
  { value: 'greater_than_or_equal', label: 'Greater Than or Equal (≥)' },
  { value: 'less_than_or_equal', label: 'Less Than or Equal (≤)' },
  { value: 'contains', label: 'Contains' },
  { value: 'not_contains', label: 'Not Contains' },
] as const;

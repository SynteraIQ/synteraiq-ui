import { Node } from '@xyflow/react';
import { WorkflowSchema, NodeType } from '../model/workflow-schema.types';
import { validateForm, hasErrors } from './field-validator';

/**
 * Validates a single node's data against its schema definition
 * 
 * @param node - The workflow node to validate
 * @param workflowSchema - The complete workflow schema containing node type definitions
 * @returns True if the node data is valid according to its schema, false otherwise
 * 
 * @example
 * ```ts
 * const node = {
 *   id: 'approval-1',
 *   type: 'approval',
 *   data: { label: 'CFO Approval', selectedUser: { id: '123', name: 'John' } }
 * };
 * const isValid = validateNodeData(node, workflowSchema);
 * console.log(isValid); // true if all required fields are present and valid
 * ```
 */
export function validateNodeData(
    node: Node,
    workflowSchema: WorkflowSchema
): boolean {
    // Get the node type (ensure it's a valid NodeType)
    const nodeType = node.type as NodeType;

    // Get the schema for this node type
    const nodeSchema = workflowSchema.nodeSchemas[nodeType];

    // If no schema exists for this node type, consider it valid
    if (!nodeSchema) {
        return true;
    }

    // If the node type has no dataSchema, consider it valid
    // (e.g., start nodes that don't require configuration)
    if (!nodeSchema.config?.dataSchema) {
        return true;
    }

    // Validate the node's data against its schema
    const errors = validateForm(node.data || {}, nodeSchema.config.dataSchema);

    // Return true if there are no errors
    return !hasErrors(errors);
}

/**
 * Validates all nodes in a workflow
 * 
 * Checks each node's data against its schema definition and returns true only if
 * ALL nodes are valid. Nodes without a dataSchema (like start nodes) are
 * automatically considered valid.
 * 
 * @param nodes - Array of workflow nodes to validate
 * @param workflowSchema - The complete workflow schema containing node type definitions
 * @returns True if all nodes are valid, false if any node has validation errors
 * 
 * @example
 * ```ts
 * const nodes = [
 *   { id: 'start-1', type: 'start', data: { label: 'Start' } },
 *   { id: 'approval-1', type: 'approval', data: { label: 'CFO', selectedUser: {...} } },
 *   { id: 'approval-2', type: 'approval', data: { label: 'CEO', selectedUser: {...} } }
 * ];
 * 
 * const isValid = validateAllNodes(nodes, workflowSchema);
 * if (!isValid) {
 *   console.error('Some nodes have invalid data');
 * }
 * ```
 * 
 * @example
 * ```ts
 * // Use before workflow execution
 * function executeWorkflow() {
 *   const nodes = getNodes();
 *   if (!validateAllNodes(nodes, workflowSchema)) {
 *     alert('Please complete all required fields before running the workflow');
 *     return;
 *   }
 *   // Proceed with execution...
 * }
 * ```
 */
export function validateAllNodes(
    nodes: Node[],
    workflowSchema: WorkflowSchema
): boolean {
    // Validate each node
    for (const node of nodes) {
        const isValid = validateNodeData(node, workflowSchema);

        // If any node is invalid, return false immediately
        if (!isValid) {
            return false;
        }
    }

    // All nodes are valid
    return true;
}

/**
 * Validates workflow structure against schema rules
 * 
 * @param nodes - Array of workflow nodes
 * @param workflowSchema - The workflow schema with structural validation rules
 * @returns Object with isValid flag and error message if invalid
 * 
 * @example
 * ```ts
 * const structureValidation = validateWorkflowStructure(nodes, schema);
 * if (!structureValidation.isValid) {
 *   toast.error(structureValidation.errorMessage);
 * }
 * ```
 */
export function validateWorkflowStructure(
    nodes: Node[],
    workflowSchema: WorkflowSchema
): { isValid: boolean; errorMessage?: string } {
    // If no structural validation rules, consider valid
    if (!workflowSchema.structuralValidation?.requiredNodeTypes) {
        return { isValid: true };
    }

    // Check each required node type rule
    for (const rule of workflowSchema.structuralValidation.requiredNodeTypes) {
        const count = nodes.filter(node => node.type === rule.nodeType).length;
        
        if (count < rule.minCount) {
            return {
                isValid: false,
                errorMessage: rule.errorMessage
            };
        }
    }

    return { isValid: true };
}


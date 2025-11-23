/**
 * ============================================================================
 * TEMPORARY LOCALSTORAGE FALLBACK FOR WORKFLOWS
 * ============================================================================
 * 
 * TODO: REMOVE THIS ENTIRE FILE once backend workflow endpoints are fully implemented
 * 
 * This file provides localStorage fallback for workflow operations when the backend
 * is not available. All localStorage logic is centralized here for easy removal.
 * 
 * Backend endpoints to be implemented:
 * - POST /api/v1/workflows/from-builder (save workflow)
 * - GET /api/v1/workflows/list (list workflows)
 * 
 * ============================================================================
 */

import type { Node, Edge } from '@xyflow/react';

// ============================================================================
// TYPES
// ============================================================================

export interface LocalStorageWorkflow {
    id: string;
    name: string;
    description: string;
    workflow_type: string;
    workflow_flavor?: string;
    scope?: 'account' | 'workspace' | 'playbook';
    is_active?: boolean;
    version?: number;
    nodes: Node[];
    edges: Edge[];
    created_at: string;
    updated_at: string;
    settings?: Record<string, any>;
}

interface WorkflowIndex {
    [id: string]: {
        name: string;
        workflow_type: string;
        created_at: string;
        updated_at: string;
    };
}

// ============================================================================
// CONSTANTS
// ============================================================================

const WORKFLOW_KEY_PREFIX = 'synteraiq_workflow_';
const WORKFLOW_INDEX_KEY = 'synteraiq_workflows_index';

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Generate a simple UUID v4
 */
export function generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

/**
 * Get the localStorage key for a workflow
 */
function getWorkflowKey(id: string): string {
    return `${WORKFLOW_KEY_PREFIX}${id}`;
}

/**
 * Get the workflow index from localStorage
 */
function getWorkflowIndex(): WorkflowIndex {
    try {
        const indexStr = localStorage.getItem(WORKFLOW_INDEX_KEY);
        return indexStr ? JSON.parse(indexStr) : {};
    } catch (error) {
        console.error('Failed to parse workflow index:', error);
        return {};
    }
}

/**
 * Update the workflow index
 */
function updateWorkflowIndex(id: string, workflow: LocalStorageWorkflow): void {
    try {
        const index = getWorkflowIndex();
        index[id] = {
            name: workflow.name,
            workflow_type: workflow.workflow_type,
            created_at: workflow.created_at,
            updated_at: workflow.updated_at,
        };
        localStorage.setItem(WORKFLOW_INDEX_KEY, JSON.stringify(index));
    } catch (error) {
        console.error('Failed to update workflow index:', error);
    }
}

/**
 * Remove a workflow from the index
 */
function removeFromWorkflowIndex(id: string): void {
    try {
        const index = getWorkflowIndex();
        delete index[id];
        localStorage.setItem(WORKFLOW_INDEX_KEY, JSON.stringify(index));
    } catch (error) {
        console.error('Failed to remove from workflow index:', error);
    }
}

// ============================================================================
// PUBLIC API
// ============================================================================

/**
 * Save a workflow to localStorage
 */
export function saveWorkflowToLocalStorage(
    workflow: Omit<LocalStorageWorkflow, 'id' | 'created_at' | 'updated_at'>,
    existingId?: string
): LocalStorageWorkflow {
    const id = existingId || generateUUID();
    const now = new Date().toISOString();
    
    const workflowData: LocalStorageWorkflow = {
        ...workflow,
        id,
        created_at: existingId ? (getWorkflowFromLocalStorage(existingId)?.created_at || now) : now,
        updated_at: now,
        workflow_flavor: workflow.workflow_flavor || 'visual',
        scope: workflow.scope || 'workspace',
        is_active: workflow.is_active ?? true,
        version: workflow.version || 1,
    };

    try {
        // Save the workflow data
        localStorage.setItem(getWorkflowKey(id), JSON.stringify(workflowData));
        
        // Update the index
        updateWorkflowIndex(id, workflowData);
        
        console.log(`✅ Workflow ${id} saved to localStorage`);
        return workflowData;
    } catch (error) {
        console.error('Failed to save workflow to localStorage:', error);
        throw new Error('Failed to save workflow locally');
    }
}

/**
 * Get a workflow from localStorage by ID
 */
export function getWorkflowFromLocalStorage(id: string): LocalStorageWorkflow | null {
    try {
        const workflowStr = localStorage.getItem(getWorkflowKey(id));
        return workflowStr ? JSON.parse(workflowStr) : null;
    } catch (error) {
        console.error('Failed to get workflow from localStorage:', error);
        return null;
    }
}

/**
 * Get all workflows from localStorage
 */
export function getAllWorkflowsFromLocalStorage(): LocalStorageWorkflow[] {
    try {
        const index = getWorkflowIndex();
        const workflows: LocalStorageWorkflow[] = [];

        for (const id in index) {
            const workflow = getWorkflowFromLocalStorage(id);
            if (workflow) {
                workflows.push(workflow);
            }
        }

        // Sort by updated_at descending (most recent first)
        workflows.sort((a, b) => {
            return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        });

        return workflows;
    } catch (error) {
        console.error('Failed to get workflows from localStorage:', error);
        return [];
    }
}

/**
 * Delete a workflow from localStorage
 */
export function deleteWorkflowFromLocalStorage(id: string): void {
    try {
        localStorage.removeItem(getWorkflowKey(id));
        removeFromWorkflowIndex(id);
        console.log(`✅ Workflow ${id} deleted from localStorage`);
    } catch (error) {
        console.error('Failed to delete workflow from localStorage:', error);
    }
}

/**
 * Clear all workflows from localStorage
 */
export function clearAllWorkflowsFromLocalStorage(): void {
    try {
        const index = getWorkflowIndex();
        
        // Remove all workflow data
        for (const id in index) {
            localStorage.removeItem(getWorkflowKey(id));
        }
        
        // Clear the index
        localStorage.removeItem(WORKFLOW_INDEX_KEY);
        
        console.log('✅ All workflows cleared from localStorage');
    } catch (error) {
        console.error('Failed to clear workflows from localStorage:', error);
    }
}


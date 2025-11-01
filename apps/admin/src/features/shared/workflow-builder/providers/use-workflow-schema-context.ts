import { useContext } from 'react';
import { WorkflowSchemaContext } from './workflow-schema-provider';

/**
 * Custom hook to access the workflow schema context
 * 
 * This hook provides access to the workflow schema state and all getter methods.
 * It must be used within a WorkflowSchemaProvider.
 * 
 * @throws Error if used outside of WorkflowSchemaProvider
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { schema, readonly, getNodeSchema } = useWorkflowSchemaContext();
 *   
 *   const nodeSchema = getNodeSchema('approval');
 *   // ...
 * }
 * ```
 */
export function useWorkflowSchemaContext() {
    const context = useContext(WorkflowSchemaContext);

    if (context === undefined) {
        throw new Error(
            'useWorkflowSchemaContext must be used within a WorkflowSchemaProvider. ' +
            'Make sure to wrap your component tree with <WorkflowSchemaProvider>.'
        );
    }

    return context;
}


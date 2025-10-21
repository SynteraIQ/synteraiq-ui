import { NodeDataSchema } from '../../model/workflow-schema.types';

/**
 * Props for the DynamicForm component
 */
export interface DynamicFormProps {
    /** The schema definition for the form fields */
    dataSchema: NodeDataSchema;

    /** Initial data values for the form */
    initialData: Record<string, unknown>;

    /** Callback when the form is saved with valid data */
    onSave: (data: Record<string, unknown>) => void;

    /** Callback when the form is cancelled */
    onCancel: () => void;
}


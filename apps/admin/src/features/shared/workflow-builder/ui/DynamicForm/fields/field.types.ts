import { DataFieldSchema } from '@/src/features/shared/workflow-builder/model/workflow-schema.types';

/**
 * Base props interface for all field components
 */
export interface BaseFieldProps {
    /** The name/key of the field in the form data */
    fieldName: string;

    /** The schema definition for this field */
    fieldSchema: DataFieldSchema;

    /** The current value of the field */
    value: unknown;

    /** Error message to display (if any) */
    error?: string;

    /** Callback when the field value changes */
    onChange: (value: unknown) => void;

    /** Callback when the field loses focus */
    onBlur: () => void;
}


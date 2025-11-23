import { DataFieldSchema } from '@/src/features/platform/workflow-builder/model/workflow-schema.types';

export interface BaseFieldProps {
    fieldName: string;
    fieldSchema: DataFieldSchema;
    value: unknown;
    error?: string;
    onChange: (newValue: unknown) => void;
    onBlur: () => void;
}

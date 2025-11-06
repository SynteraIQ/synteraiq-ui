import { DynamicFieldSchema } from '../types/field-schema';

export interface DynamicFieldProps {
  fieldName: string;
  fieldSchema: DynamicFieldSchema;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
  onBlur: () => void;
}

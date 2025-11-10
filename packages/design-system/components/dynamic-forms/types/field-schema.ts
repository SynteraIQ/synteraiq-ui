export type DynamicFieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'date'
  | 'time'
  | 'array'
  | 'object'
  | 'email'
  | 'url'
  | 'radio'
  | 'select'
  | 'multiselect'
  | 'json'
  | 'user'
  | string;

export interface DynamicFieldSchema {
  type: DynamicFieldType;
  required: boolean;
  default?: unknown;
  label: string;
  description?: string;
  options?: Array<{ value: unknown; label: string }>;
  validation?: {
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    customValidations?: Record<string, boolean>;
    enum?: unknown[];
    requiredWhen?: {
      field: string;
      value: unknown;
    };
  };
  schema?: DynamicFormSchema;
  ui?: {
    widget?: 'text' | 'number' | 'select' | 'multiselect' | 'textarea' | 'checkbox' | 'date' | 'custom';
    placeholder?: string;
    options?: Array<{ value: unknown; label: string }>;
    hidden?: boolean;
    disabled?: boolean;
    visibleWhen?: {
      field: string;
      value: unknown;
    };
  };
  fetch?: {
    source: string;
    displayField: string;
    valueField: string;
    storeFields?: string[];
  };
}

export interface DynamicFormSchema {
  fields: Record<string, DynamicFieldSchema>;
}

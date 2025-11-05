/**
 * Dynamic Dashboard Backend Types
 * 
 * Type definitions for backend-driven component registry.
 */

/**
 * JSON Schema definition for component props validation
 */
export interface JSONSchema {
  type: string;
  required?: string[];
  properties?: Record<string, any>;
  items?: JSONSchema;
  additionalProperties?: boolean;
  [key: string]: any;
}

/**
 * Component metadata from backend
 */
export interface BackendComponentMetadata {
  /** Component type identifier */
  type: string;
  /** File name in dynamic-components directory (without extension) */
  fileName: string;
  /** Human-readable display name */
  displayName: string;
  /** Optional description */
  description?: string;
  /** JSON Schema for props validation */
  propsSchema: JSONSchema;
}

/**
 * Response from component registry API
 */
export interface ComponentRegistryResponse {
  /** List of available components */
  components: BackendComponentMetadata[];
}


/**
 * Dynamic Dashboard Schema Types
 * 
 * Defines the core schema structure for dynamically rendered components.
 * Similar to WorkflowBuilder's NodeSchema but for dashboard composition.
 */

/**
 * Layout configuration for component positioning and sizing
 * Uses Tailwind grid system with responsive breakpoints
 */
export interface LayoutConfig {
  /** Responsive column span configuration */
  colSpan?: {
    xs?: number;  // Mobile (default)
    sm?: number;  // Small tablets (640px+)
    md?: number;  // Tablets (768px+)
    lg?: number;  // Laptops (1024px+)
    xl?: number;  // Desktops (1280px+)
  };
  /** Additional Tailwind classes for custom styling */
  className?: string;
}

export type DynamicComponentStatusState = 'loading' | 'empty' | 'error';

export interface DynamicComponentStatus {
  /** Current lifecycle state */
  state: DynamicComponentStatusState;
  /** Optional human-readable message */
  message?: string;
  /** Optional call-to-action label */
  actionLabel?: string;
  /** Optional call-to-action href */
  actionHref?: string;
}

/**
 * Base component schema
 * All dynamic components must conform to this structure
 */
export interface BaseComponentSchema {
  /** Optional component identifier for stable React keys and debugging */
  id?: string;
  /** Component type (must match registry key) */
  type: string;
  /** Layout configuration for positioning */
  layout?: LayoutConfig;
  /** Component-specific props (defined per component type) */
  props: Record<string, any>;
  /** Optional status metadata (loading/empty/error) */
  status?: DynamicComponentStatus;
}

/**
 * Type guard to check if an object is a valid BaseComponentSchema
 */
export function isValidComponentSchema(obj: any): obj is BaseComponentSchema {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    (typeof obj.id === 'undefined' || typeof obj.id === 'string') &&
    typeof obj.type === 'string' &&
    typeof obj.props === 'object' &&
    obj.props !== null
  );
}


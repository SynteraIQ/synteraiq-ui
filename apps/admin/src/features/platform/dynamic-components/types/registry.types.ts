/**
 * Component Registry Types
 * 
 * Defines types for the dynamic component registry system.
 */

import type { ComponentType as ReactComponentType } from 'react';

/**
 * React component type that accepts any props
 */
export type ComponentType = ReactComponentType<any>;

/**
 * Entry in the component registry
 */
export interface ComponentRegistryEntry {
  /** React component to render */
  component: ComponentType;
  /** Optional JSON Schema for props validation (future use) */
  propsSchema?: Record<string, any>;
}

/**
 * Component registry map
 * Maps component type strings to their registry entries
 */
export type ComponentRegistry = Record<string, ComponentRegistryEntry>;


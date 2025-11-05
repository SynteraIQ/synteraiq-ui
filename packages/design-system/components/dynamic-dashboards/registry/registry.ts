/**
 * Dynamic Component Registry
 * 
 * Backend-driven registry for managing dynamic component mappings.
 * Supports dynamic imports and JSON Schema validation.
 */

import { ComponentRegistry, ComponentRegistryEntry } from '../types/registry.types';

/**
 * Component metadata with JSON Schema
 */
export interface ComponentMetadata {
  type: string;
  fileName: string;
  displayName: string;
  description?: string;
  propsSchema: any;
}

/**
 * Dynamic Component Registry Class
 * Manages registration and lookup of dynamic components with backend support
 */
class DynamicComponentRegistry {
  private registry: ComponentRegistry = {};
  private metadata: Map<string, ComponentMetadata> = new Map();
  private componentLoader?: (fileName: string) => Promise<React.ComponentType<any>>;

  /**
   * Set the component loader function
   * Must be called before initializeFromBackend()
   * 
   * @param loader - Function that dynamically imports a component by file name
   * @example
   * ```typescript
   * componentRegistry.setComponentLoader(async (fileName) => {
   *   const module = await import(`@/features/dynamic-components/${fileName}`);
   *   return module.default || module[fileName];
   * });
   * ```
   */
  setComponentLoader(loader: (fileName: string) => Promise<React.ComponentType<any>>): void {
    this.componentLoader = loader;
  }

  /**
   * Initialize registry from backend metadata
   * @param components - Array of component metadata from backend
   * @throws Error if component loader is not set
   */
  async initializeFromBackend(components: ComponentMetadata[]): Promise<void> {
    if (!this.componentLoader) {
      throw new Error('Component loader not set. Call setComponentLoader() first.');
    }

    for (const meta of components) {
      // Store metadata
      this.metadata.set(meta.type, meta);

      // Load component dynamically using app-provided loader
      try {
        const component = await this.componentLoader(meta.fileName);
        this.register(meta.type, { component });
      } catch (error) {
        console.error(`Failed to load component "${meta.type}" (${meta.fileName}):`, error);
      }
    }
  }

  /**
   * Get component metadata
   * @param type - Component type identifier
   * @returns Component metadata or undefined
   */
  getMetadata(type: string): ComponentMetadata | undefined {
    return this.metadata.get(type);
  }

  /**
   * Register a component type
   * @param type - Component type identifier (e.g., 'table', 'layout')
   * @param entry - Component registry entry with component and optional schema
   */
  register(type: string, entry: ComponentRegistryEntry): void {
    if (this.registry[type]) {
      console.warn(`Component type "${type}" is already registered. Overwriting.`);
    }
    this.registry[type] = entry;
  }

  /**
   * Get a registered component entry
   * @param type - Component type identifier
   * @returns Component registry entry or undefined if not found
   */
  get(type: string): ComponentRegistryEntry | undefined {
    return this.registry[type];
  }

  /**
   * Check if a component type is registered
   * @param type - Component type identifier
   * @returns True if component is registered
   */
  has(type: string): boolean {
    return type in this.registry;
  }

  /**
   * Get all registered components
   * @returns Complete registry map
   */
  getAll(): ComponentRegistry {
    return { ...this.registry };
  }

  /**
   * Get all registered component types
   * @returns Array of registered type strings
   */
  getTypes(): string[] {
    return Object.keys(this.registry);
  }

  /**
   * Unregister a component type
   * @param type - Component type identifier
   */
  unregister(type: string): void {
    delete this.registry[type];
  }

  /**
   * Clear all registered components
   */
  clear(): void {
    this.registry = {};
  }
}

/**
 * Singleton instance of the component registry
 * Import and use this instance throughout your application
 */
export const componentRegistry = new DynamicComponentRegistry();


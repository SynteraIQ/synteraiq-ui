/**
 * Dynamic Component Registry
 * 
 * Singleton registry for managing dynamic component mappings.
 * Components must be registered before they can be rendered dynamically.
 */

import { ComponentRegistry, ComponentRegistryEntry } from '../types/registry.types';

/**
 * Dynamic Component Registry Class
 * Manages registration and lookup of dynamic components
 */
class DynamicComponentRegistry {
  private registry: ComponentRegistry = {};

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


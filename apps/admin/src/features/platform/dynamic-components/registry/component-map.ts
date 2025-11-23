/**
 * Default Component Map
 * 
 * Default mappings for built-in dynamic components.
 * This is imported and auto-registered when the dynamic dashboard system is initialized.
 */

import { ComponentRegistry } from '../types/registry.types';

// Dynamic components will be imported here once they're created
// For now, we'll export an empty map that will be populated later
export const defaultComponentMap: ComponentRegistry = {
  // Will be populated after components are created:
  // layout: { component: DynamicLayout },
  // table: { component: DynamicTable }
};

/**
 * Initialize default components in the registry
 * This is called automatically when the dynamic dashboard system is imported
 */
export function initializeDefaultComponents(registry: any): void {
  Object.entries(defaultComponentMap).forEach(([type, entry]) => {
    registry.register(type, entry);
  });
}


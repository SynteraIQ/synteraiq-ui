/**
 * Dynamic Component Registry
 *
 * Central registry for managing dynamic component mappings.
 * Supports dynamic imports and JSON Schema validation.
 */

import { ComponentRegistry, ComponentRegistryEntry } from '../types/registry.types';

/**
 * Minimal JSON schema representation for component props.
 * This keeps the design system agnostic of specific validation libraries.
 */
export type ComponentPropsSchema = Record<string, unknown>;

/**
 * Component definition with metadata and props schema.
 */
export interface DynamicComponentDefinition {
  type: string;
  fileName: string;
  displayName: string;
  description?: string;
  propsSchema: ComponentPropsSchema;
}

/**
 * Static registry entries exported for host applications.
 * Host apps can use this dataset to display available components or bootstrap registries.
 */
export const dynamicComponentRegistry: DynamicComponentDefinition[] = [
  {
    type: 'table',
    fileName: 'DynamicTable',
    displayName: 'Data Table',
    description: 'Schema-driven table with search and column types',
    propsSchema: {
      type: 'object',
      required: ['columns', 'data'],
      properties: {
        columns: {
          type: 'array',
          items: {
            type: 'object',
            required: ['key', 'label'],
            properties: {
              key: { type: 'string' },
              label: { type: 'string' },
              type: {
                type: 'string',
                enum: ['text', 'number', 'date', 'badge', 'custom'],
              },
              sortable: { type: 'boolean' },
              className: { type: 'string' },
            },
          },
        },
        data: {
          type: 'array',
          items: { type: 'object' },
        },
        searchFields: {
          type: 'array',
          items: { type: 'string' },
        },
        searchPlaceholder: { type: 'string' },
        emptyMessage: { type: 'string' },
        itemName: { type: 'string' },
        className: { type: 'string' },
      },
    },
  },
  {
    type: 'proposals-table',
    fileName: 'ProposalsTable',
    displayName: 'Proposals Table',
    description: 'Read-only proposals table with amount, status, and requester details',
    propsSchema: {
      type: 'object',
      required: ['data'],
      additionalProperties: true,
      properties: {
        data: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: true,
          },
        },
      },
    },
  },
  {
    type: 'layout',
    fileName: 'DynamicLayout',
    displayName: 'Layout Container',
    description: 'Grid-based layout for organizing child components',
    propsSchema: {
      type: 'object',
      properties: {
        children: {
          type: 'array',
          items: { type: 'object' },
        },
        direction: {
          type: 'string',
          enum: ['row', 'column'],
        },
        gap: { type: 'string' },
        className: { type: 'string' },
      },
    },
  },
  {
    type: 'card',
    fileName: 'DynamicCard',
    displayName: 'Insight Card',
    description: 'Cards for AI assistants and insights',
    propsSchema: {
      type: 'object',
      required: ['title'],
      properties: {
        variant: {
          type: 'string',
          enum: ['metric', 'insight'],
        },
        title: { type: 'string' },
        description: { type: 'string' },
        icon: {
          type: 'object',
          required: ['name'],
          properties: {
            type: {
              type: 'string',
              enum: ['lucide', 'playbook'],
            },
            name: { type: 'string' },
            color: { type: 'string' },
            backgroundColor: { type: 'string' },
          },
        },
        metrics: {
          type: 'array',
          items: {
            type: 'object',
            required: ['label', 'value'],
            properties: {
              label: { type: 'string' },
              value: {
                anyOf: [{ type: 'string' }, { type: 'number' }],
              },
              valueColor: { type: 'string' },
            },
          },
        },
        value: {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
        valueColor: { type: 'string' },
        progress: {
          type: 'object',
          required: ['percentage'],
          properties: {
            percentage: {
              type: 'number',
              minimum: 0,
              maximum: 100,
            },
            color: { type: 'string' },
            label: { type: 'string' },
            trackColor: { type: 'string' },
          },
        },
        borderColor: { type: 'string' },
        className: { type: 'string' },
        hoverable: { type: 'boolean' },
        interactive: { type: 'boolean' },
      },
    },
  },
  {
    type: 'chart',
    fileName: 'DynamicChart',
    displayName: 'Chart',
    description: 'Chart.js powered visualizations',
    propsSchema: {
      type: 'object',
      required: ['type', 'data'],
      properties: {
        type: {
          type: 'string',
          enum: ['line', 'bar', 'doughnut', 'pie', 'radar', 'polarArea'],
        },
        data: { type: 'object' },
        options: { type: 'object' },
        height: { type: 'number' },
        width: { type: 'number' },
        className: { type: 'string' },
        title: { type: 'string' },
        description: { type: 'string' },
      },
    },
  },
  {
    type: 'form',
    fileName: 'DynamicForm',
    displayName: 'Dynamic Form',
    description: 'Composable schema-driven form container',
    propsSchema: {
      type: 'object',
      required: ['schema'],
      properties: {
        schema: { type: 'object', additionalProperties: true },
        initialValues: { type: 'object', additionalProperties: true },
        actions: {
          type: 'array',
          items: {
            type: 'object',
            required: ['name', 'type'],
            properties: {
              name: { type: 'string' },
              type: { type: 'string', enum: ['submit', 'reset'] },
              meta: {
                type: 'object',
                properties: {
                  url: { type: 'string' },
                  method: { type: 'string', enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] },
                  dataFormat: { type: 'string', enum: ['json', 'form-data'] },
                  headers: { type: 'object', additionalProperties: { type: 'string' } },
                },
                required: ['url', 'method', 'dataFormat'],
              },
            },
          },
        },
        className: { type: 'string' },
        successMessage: { type: 'string' },
        resetMessage: { type: 'string' },
      },
    },
  },
  {
    type: 'form-field',
    fileName: 'DynamicFormField',
    displayName: 'Form Field',
    description: 'Registers a field inside a dynamic form',
    propsSchema: {
      type: 'object',
      required: ['name', 'field'],
      properties: {
        name: { type: 'string' },
        field: { type: 'object', additionalProperties: true },
        initialValue: {},
        className: { type: 'string' },
      },
    },
  },
  {
    type: 'form-button',
    fileName: 'DynamicFormButton',
    displayName: 'Form Button',
    description: 'Triggers dynamic form actions',
    propsSchema: {
      type: 'object',
      required: ['actionName'],
      properties: {
        actionName: { type: 'string' },
        label: { type: 'string' },
        description: { type: 'string' },
        variant: { type: 'string' },
        size: { type: 'string' },
        className: { type: 'string' },
      },
    },
  },
];

/**
 * Dynamic Component Registry Class
 * Manages registration and lookup of dynamic components with backend support
 */
class DynamicComponentRegistry {
  private registry: ComponentRegistry = {};
  private metadata: Map<string, DynamicComponentDefinition> = new Map();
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
  async initializeFromBackend(components: DynamicComponentDefinition[]): Promise<void> {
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
  getMetadata(type: string): DynamicComponentDefinition | undefined {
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


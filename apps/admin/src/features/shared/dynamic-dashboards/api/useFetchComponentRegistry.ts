/**
 * Component Registry API Hook
 * 
 * Fetches available components from backend with their metadata and JSON schemas.
 * Currently returns mocked data - will be replaced with real API call.
 */

import { useQuery } from '@tanstack/react-query';
import { ComponentRegistryResponse } from '../model/types';

/**
 * Mock component registry data
 * Simulates backend response with component metadata and JSON schemas
 */
const MOCK_COMPONENT_REGISTRY: ComponentRegistryResponse = {
  components: [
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
                  enum: ['text', 'number', 'date', 'badge', 'custom']
                },
                sortable: { type: 'boolean' },
                className: { type: 'string' }
              }
            }
          },
          data: {
            type: 'array',
            items: { type: 'object' }
          },
          searchFields: {
            type: 'array',
            items: { type: 'string' }
          },
          searchPlaceholder: { type: 'string' },
          emptyMessage: { type: 'string' },
          itemName: { type: 'string' },
          className: { type: 'string' }
        }
      }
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
            items: { type: 'object' }
          },
          direction: {
            type: 'string',
            enum: ['row', 'column']
          },
          gap: { type: 'string' },
          className: { type: 'string' }
        }
      }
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
            enum: ['metric', 'insight']
          },
          title: { type: 'string' },
          description: { type: 'string' },
          icon: {
            type: 'object',
            required: ['name'],
            properties: {
              type: {
                type: 'string',
                enum: ['lucide', 'playbook']
              },
              name: { type: 'string' },
              color: { type: 'string' },
              backgroundColor: { type: 'string' }
            }
          },
          metrics: {
            type: 'array',
            items: {
              type: 'object',
              required: ['label', 'value'],
              properties: {
                label: { type: 'string' },
                value: {
                  anyOf: [{ type: 'string' }, { type: 'number' }]
                },
                valueColor: { type: 'string' }
              }
            }
          },
          value: {
            anyOf: [{ type: 'string' }, { type: 'number' }]
          },
          valueColor: { type: 'string' },
          progress: {
            type: 'object',
            required: ['percentage'],
            properties: {
              percentage: {
                type: 'number',
                minimum: 0,
                maximum: 100
              },
              color: { type: 'string' },
              label: { type: 'string' },
              trackColor: { type: 'string' }
            }
          },
          borderColor: { type: 'string' },
          className: { type: 'string' },
          hoverable: { type: 'boolean' },
          interactive: { type: 'boolean' }
        }
      }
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
            enum: ['line', 'bar', 'doughnut', 'pie', 'radar', 'polarArea']
          },
          data: { type: 'object' },
          options: { type: 'object' },
          height: { type: 'number' },
          width: { type: 'number' },
          className: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' }
        }
      }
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
                meta: { type: 'object', additionalProperties: true },
              }
            }
          },
          className: { type: 'string' },
          successMessage: { type: 'string' },
          resetMessage: { type: 'string' }
        }
      }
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
          className: { type: 'string' }
        }
      }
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
          className: { type: 'string' }
        }
      }
    }
  ]
};

/**
 * Fetch component registry from backend
 * 
 * @returns Query result with component metadata
 */
export function useFetchComponentRegistry() {
  return useQuery({
    queryKey: ['component-registry'],
    queryFn: async (): Promise<ComponentRegistryResponse> => {
      // Mock API call - simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // TODO: Replace with real API call
      // const response = await fetch('/api/component-registry');
      // return response.json();
      
      return MOCK_COMPONENT_REGISTRY;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}


/**
 * Dynamic Dashboards
 * 
 * Schema-driven component system for building dynamic UIs.
 * Components can be rendered from JSON schemas delivered from backend or AI.
 * 
 * @example
 * ```tsx
 * import { DynamicRenderer, componentRegistry } from '@synteraiq/design-system';
 * 
 * const schema = {
 *   id: 'dashboard',
 *   type: 'layout',
 *   props: {
 *     children: [
 *       {
 *         id: 'users_table',
 *         type: 'table',
 *         props: {
 *           columns: [{ key: 'name', label: 'Name' }],
 *           data: [{ name: 'John' }]
 *         }
 *       }
 *     ]
 *   }
 * };
 * 
 * <DynamicRenderer schema={schema} />
 * ```
 */

// Types
export * from './types/schema.types';
export * from './types/component-props.types';
export * from './types/registry.types';

// Registry
export { componentRegistry, dynamicComponentRegistry } from './registry/registry';
export { defaultComponentMap, initializeDefaultComponents } from './registry/component-map';

// Components
export { DynamicLayout } from './components/DynamicLayout/DynamicLayout';
export type { DynamicLayoutProps } from './components/DynamicLayout/DynamicLayout.types';
export { DynamicTable } from './components/DynamicTable/DynamicTable';
export type { DynamicTableProps } from './components/DynamicTable/DynamicTable.types';
export { ProposalsTable } from './components/ProposalsTable/ProposalsTable';
export type { ProposalsTableProps, ProposalRecord } from './components/ProposalsTable/ProposalsTable.types';

// Renderer
export { DynamicRenderer } from './renderer/DynamicRenderer';
export type { DynamicRendererProps } from './renderer/DynamicRenderer';
export * from './renderer/utils';
export { DynamicEnvironmentProvider, useDynamicEnvironment }
  from './renderer/environment-context';
export type { DynamicFetchClient, DynamicEnvironmentContextValue }
  from './renderer/environment-context';
export { DynamicRegistryStatusProvider, useDynamicRegistryStatus }
  from './registry/registry-status-context';

// Validation
export { validateProps, clearValidationCache } from './validation/validate-props';
export type { ValidationResult } from './validation/validate-props';

// Registry Types
export type { DynamicComponentDefinition, ComponentPropsSchema } from './registry/registry';


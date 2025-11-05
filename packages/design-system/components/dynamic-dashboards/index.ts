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
export { componentRegistry } from './registry/registry';
export { defaultComponentMap, initializeDefaultComponents } from './registry/component-map';

// Components
export { DynamicLayout } from './components/DynamicLayout/DynamicLayout';
export type { DynamicLayoutProps } from './components/DynamicLayout/DynamicLayout.types';
export { DynamicTable } from './components/DynamicTable/DynamicTable';
export type { DynamicTableProps } from './components/DynamicTable/DynamicTable.types';

// Renderer
export { DynamicRenderer } from './renderer/DynamicRenderer';
export type { DynamicRendererProps } from './renderer/DynamicRenderer';
export * from './renderer/utils';

// Auto-register default components
import { componentRegistry } from './registry/registry';
import { DynamicLayout } from './components/DynamicLayout/DynamicLayout';
import { DynamicTable } from './components/DynamicTable/DynamicTable';

// Register built-in components
componentRegistry.register('layout', { component: DynamicLayout });
componentRegistry.register('table', { component: DynamicTable });


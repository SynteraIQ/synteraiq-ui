/**
 * Component-Specific Props Types
 * 
 * Defines the props interface for each dynamic component type.
 * Each component registered in the registry should have its props defined here.
 */

import React from 'react';
import { BaseComponentSchema } from './schema.types';
import { DynamicFormSchema, DynamicFieldSchema, DynamicFormAction } from '../../dynamic-forms';

/**
 * Layout component props
 * Container for organizing child components in grid layouts
 */
export interface LayoutComponentProps {
  /** Child component schemas to render (or rendered React nodes) */
  children?: BaseComponentSchema[] | React.ReactNode;
  /** Layout direction */
  direction?: 'row' | 'column';
  /** Gap between child components (Tailwind spacing) */
  gap?: string;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Table column type - determines how the cell value is rendered
 */
export type TableColumnType = 'text' | 'number' | 'date' | 'badge' | 'custom';

/**
 * Table column definition for schema-driven tables
 */
export interface TableColumn {
  /** Data key to access in row object */
  key: string;
  /** Display label for column header */
  label: string;
  /** Column type for rendering */
  type?: TableColumnType;
  /** Whether column is sortable */
  sortable?: boolean;
  /** Custom CSS class for column */
  className?: string;
  /** Custom render function (for 'custom' type) */
  render?: (value: any, row: Record<string, any>) => React.ReactNode;
}

/**
 * Table component props
 * Wraps LinearTable with schema-driven configuration
 */
export interface TableComponentProps {
  /** Column definitions */
  columns: TableColumn[];
  /** Table data rows */
  data: Record<string, any>[];
  /** Fields to search across */
  searchFields?: string[];
  /** Placeholder text for search input */
  searchPlaceholder?: string;
  /** Message shown when table is empty */
  emptyMessage?: string;
  /** Item name for display (e.g., "users", "departments") */
  itemName?: string;
  /** CSS class for table container */
  className?: string;
}

export type DynamicCardVariant = 'metric' | 'insight';

export interface DynamicCardIcon {
  type?: 'lucide' | 'playbook';
  name: string;
  color?: string;
  backgroundColor?: string;
}

export interface DynamicCardMetric {
  label: string;
  value: string | number;
  valueColor?: string;
}

export interface DynamicCardProgress {
  percentage: number;
  color?: string;
  label?: string;
  trackColor?: string;
}

export interface CardComponentProps {
  variant?: DynamicCardVariant;
  title: string;
  description?: string;
  icon?: DynamicCardIcon;
  metrics?: DynamicCardMetric[];
  value?: string | number;
  valueColor?: string;
  progress?: DynamicCardProgress;
  borderColor?: string;
  className?: string;
  hoverable?: boolean;
  interactive?: boolean;
}

export type ChartComponentType = 'line' | 'bar' | 'doughnut' | 'pie' | 'radar' | 'polarArea';

export interface ChartComponentProps {
  type: ChartComponentType;
  data: Record<string, unknown>;
  options?: Record<string, unknown>;
  height?: number;
  width?: number;
  className?: string;
  title?: string;
  description?: string;
}

export interface FormComponentProps {
  schema: DynamicFormSchema;
  initialValues?: Record<string, unknown>;
  actions?: DynamicFormAction[];
  className?: string;
  successMessage?: string;
  resetMessage?: string;
  children?: React.ReactNode;
}

export interface FormFieldComponentProps {
  name: string;
  field: DynamicFieldSchema;
  initialValue?: unknown;
  className?: string;
}

export interface FormButtonComponentProps {
  actionName: string;
  label?: string;
  description?: string;
  variant?: string;
  size?: string;
  className?: string;
}


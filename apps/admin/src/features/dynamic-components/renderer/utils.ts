/**
 * Dynamic Renderer Utility Functions
 * 
 * Helper functions for schema processing and rendering.
 */

import { LayoutConfig, BaseComponentSchema } from '../types/schema.types';
import { cn } from '@synteraiq/design-system';

/**
 * Generate Tailwind CSS classes from layout configuration
 * Converts responsive colSpan configuration to Tailwind grid classes
 * 
 * @param layout - Layout configuration object
 * @returns Combined Tailwind class string
 */
export function generateLayoutClasses(layout?: LayoutConfig): string {
  if (!layout) return '';

  const classes: string[] = [];

  // Add responsive column span classes
  if (layout.colSpan) {
    const { xs, sm, md, lg, xl } = layout.colSpan;

    // Default (xs) breakpoint
    if (xs) {
      classes.push(`col-span-${xs}`);
    }

    // Small breakpoint (640px+)
    if (sm) {
      classes.push(`sm:col-span-${sm}`);
    }

    // Medium breakpoint (768px+)
    if (md) {
      classes.push(`md:col-span-${md}`);
    }

    // Large breakpoint (1024px+)
    if (lg) {
      classes.push(`lg:col-span-${lg}`);
    }

    // Extra large breakpoint (1280px+)
    if (xl) {
      classes.push(`xl:col-span-${xl}`);
    }
  }

  // Add custom className if provided
  if (layout.className) {
    classes.push(layout.className);
  }

  return cn(...classes);
}

/**
 * Validate a component schema structure
 * Checks for required fields and valid structure
 * 
 * @param schema - Component schema to validate
 * @returns True if schema is valid, false otherwise
 */
export function validateSchema(schema: any): schema is BaseComponentSchema {
  if (!schema || typeof schema !== 'object') {
    console.error('Invalid schema: not an object', schema);
    return false;
  }

  if (typeof schema.id !== 'undefined' && (typeof schema.id !== 'string' || schema.id.length === 0)) {
    console.error('Invalid schema: id must be a non-empty string when provided', schema);
    return false;
  }

  if (typeof schema.type !== 'string' || !schema.type) {
    console.error('Invalid schema: missing or invalid type', schema);
    return false;
  }

  if (!schema.props || typeof schema.props !== 'object') {
    console.error('Invalid schema: missing or invalid props', schema);
    return false;
  }

  return true;
}

/**
 * Generate a unique key for a component schema
 * Used for React key prop in rendered components
 * 
 * @param schema - Component schema
 * @param index - Optional index for additional uniqueness
 * @returns Unique key string
 */
export function generateComponentKey(schema: BaseComponentSchema, index?: number): string {
  const indexSuffix = typeof index === 'number' ? `-${index}` : '';
  if (schema.id && schema.id.trim().length > 0) {
    return `${schema.type}-${schema.id}${indexSuffix}`;
  }

  const fallback = typeof index === 'number' ? `auto-${index}` : 'auto';
  return `${schema.type}-${fallback}${indexSuffix}`;
}


/**
 * Common type definitions for the design system
 */

import { type VariantProps } from "class-variance-authority";

// Re-export VariantProps for cleaner imports
export type { VariantProps };

// Common component props
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

// Size variants that are commonly used across components
export type CommonSize = "sm" | "default" | "lg";

// Common variant types
export type CommonVariant = "default" | "outline" | "ghost" | "destructive";
/**
 * Landing Page Type Definitions
 * Shared types for all landing page variations
 */

import type { LucideIcon } from 'lucide-react';

/**
 * Individual landing page item (card)
 */
export interface LandingItem {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  href?: string;
  status?: 'Active' | 'Beta' | 'Coming Q2' | 'Coming Q3' | 'Coming Q4' | 'Roadmap' | 'In Development' | 'Future';
  statusColor?: 'green' | 'purple' | 'yellow' | 'blue' | 'gray';
  available?: boolean;
  bullets?: string[];
  size?: 'default' | 'large';
}

/**
 * Landing page layer (section)
 */
export interface LandingLayer {
  id: string;
  title: string;
  description?: string;
  priority: number;
  items: LandingItem[];
}
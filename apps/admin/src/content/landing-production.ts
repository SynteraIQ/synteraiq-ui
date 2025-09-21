/**
 * Landing Page Content - Production Mode
 * Shows only active, available features for real users
 */

import {
  DollarSign,
  FileText,
  TrendingUp,
  Settings,
  Shield,
  Users,
  Database,
  Activity
} from 'lucide-react';
import type { LandingLayer, LandingItem } from './landing-types';

export const productionBannerTagline = "Enterprise IQ Platform — Intelligent, Integrated, Secure";

/**
 * Production layers - only shows active features
 */
export const productionLayers: LandingLayer[] = [
  {
    id: 'active-products',
    title: 'Active Products',
    description: 'Production-ready intelligent solutions',
    priority: 1,
    items: [
      {
        id: 'capex',
        title: 'CapEx IQ',
        description: 'Capital expenditure planning and tracking',
        icon: DollarSign,
        href: '/capex/dashboard',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          '5-year planning cycles',
          'Real-time budget tracking',
          'Automated approval workflows'
        ]
      },
      {
        id: 'aop',
        title: 'AOP IQ',
        description: 'Annual operating plan management',
        icon: TrendingUp,
        href: '/aop/dashboard',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Budget variance analysis',
          'Department-level planning',
          'Performance metrics tracking'
        ]
      }
    ]
  },
  {
    id: 'platform-tools',
    title: 'Platform Tools',
    description: 'Core platform capabilities',
    priority: 2,
    items: [
      {
        id: 'workflows',
        title: 'Workflows',
        description: 'Business process automation',
        icon: Activity,
        href: '/workflows',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Visual workflow designer',
          'Multi-stage approvals',
          'Email notifications'
        ]
      },
      {
        id: 'reports',
        title: 'Reports',
        description: 'Business intelligence and analytics',
        icon: FileText,
        href: '/reports',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Custom report builder',
          'Scheduled reports',
          'Export to Excel/PDF'
        ]
      },
      {
        id: 'data-management',
        title: 'Data Management',
        description: 'Master data and integrations',
        icon: Database,
        href: '/data',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Data import/export',
          'API integrations',
          'Data validation rules'
        ]
      }
    ]
  },
  {
    id: 'administration',
    title: 'Administration',
    description: 'System configuration and security',
    priority: 3,
    items: [
      {
        id: 'user-management',
        title: 'User Management',
        description: 'Users, roles, and permissions',
        icon: Users,
        href: '/account/users',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Role-based access control',
          'Department assignments',
          'Audit trail'
        ]
      },
      {
        id: 'governance',
        title: 'Governance',
        description: 'Compliance and security policies',
        icon: Shield,
        href: '/account/governance',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Security policies',
          'Compliance tracking',
          'Risk management'
        ]
      },
      {
        id: 'settings',
        title: 'Settings',
        description: 'System configuration',
        icon: Settings,
        href: '/account',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Workspace configuration',
          'Notification preferences',
          'System parameters'
        ]
      }
    ]
  }
];

/**
 * Get production landing content
 * Filters out any non-active or unavailable items
 */
export function getProductionLandingContent(): {
  bannerTagline: string;
  layers: LandingLayer[];
} {
  // Filter to only show active, available items
  const filteredLayers = productionLayers.map(layer => ({
    ...layer,
    items: layer.items.filter(item =>
      item.status === 'Active' && item.available === true
    )
  })).filter(layer => layer.items.length > 0); // Remove empty layers

  return {
    bannerTagline: productionBannerTagline,
    layers: filteredLayers
  };
}
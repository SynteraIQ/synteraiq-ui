/**
 * Landing Page Content - Demo/Investor Mode
 * Shows all features including coming soon for investor presentations
 */

import {
  DollarSign,
  Package,
  TrendingUp,
  BarChart,
  FileText,
  GitBranch,
  Settings,
  Shield,
  Users,
  Database,
  Activity,
  Brain,
  Sparkles,
  Zap,
  Globe,
  Cloud,
  Lock,
  Award,
  Target,
  Briefcase,
  ShoppingCart,
  Truck,
  Building
} from 'lucide-react';
import type { LandingLayer, LandingItem } from './landing-types';

export const demoBannerTagline = "Every IQ is Role-based • Context-aware • Governed — secure and enterprise-ready";

/**
 * Demo layers - shows all features including future roadmap
 */
export const demoLayers: LandingLayer[] = [
  {
    id: 'featured-products',
    title: '🚀 Featured Products',
    description: 'Intelligent solutions transforming enterprise operations',
    priority: 1,
    items: [
      {
        id: 'capex',
        title: 'CapEx IQ',
        description: 'Intelligent capital planning with AI-powered insights',
        icon: DollarSign,
        href: '/capex/dashboard',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'AI-driven investment recommendations',
          '5-year strategic planning',
          'Real-time ROI tracking',
          'Automated approval workflows'
        ]
      },
      {
        id: 'aop',
        title: 'AOP IQ',
        description: 'Smart annual planning with predictive analytics',
        icon: TrendingUp,
        href: '/aop/dashboard',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'ML-based forecasting',
          'Scenario modeling',
          'Variance analysis',
          'Performance dashboards'
        ]
      },
      {
        id: 'procurement',
        title: 'Procurement IQ',
        description: 'End-to-end intelligent procurement',
        icon: ShoppingCart,
        href: '/procurement',
        status: 'Coming Q2',
        statusColor: 'yellow',
        available: false,
        bullets: [
          'Vendor AI scoring',
          'Smart contract management',
          'Automated RFQ/RFP',
          'Spend analytics'
        ]
      },
      {
        id: 'supply-chain',
        title: 'Supply Chain IQ',
        description: 'AI-optimized supply chain management',
        icon: Truck,
        href: '/supply-chain',
        status: 'Coming Q3',
        statusColor: 'blue',
        available: false,
        bullets: [
          'Demand forecasting AI',
          'Route optimization',
          'Inventory predictions',
          'Risk monitoring'
        ]
      }
    ]
  },
  {
    id: 'ai-capabilities',
    title: '🧠 AI & Intelligence',
    description: 'Cutting-edge AI capabilities powering every IQ',
    priority: 2,
    items: [
      {
        id: 'ai-assistant',
        title: 'AI Assistant',
        description: 'Natural language business intelligence',
        icon: Brain,
        href: '/ai-assistant',
        status: 'Beta',
        statusColor: 'purple',
        available: true,
        bullets: [
          'Natural language queries',
          'Contextual recommendations',
          'Automated insights',
          'Learning from usage'
        ]
      },
      {
        id: 'predictive-analytics',
        title: 'Predictive Analytics',
        description: 'Machine learning powered forecasting',
        icon: Sparkles,
        href: '/analytics',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Time series forecasting',
          'Anomaly detection',
          'Pattern recognition',
          'What-if scenarios'
        ]
      },
      {
        id: 'intelligent-automation',
        title: 'Intelligent Automation',
        description: 'Smart workflow automation with AI',
        icon: Zap,
        href: '/automation',
        status: 'Coming Q2',
        statusColor: 'yellow',
        available: false,
        bullets: [
          'Process mining',
          'RPA integration',
          'Smart routing',
          'Self-healing workflows'
        ]
      }
    ]
  },
  {
    id: 'productivity-tools',
    title: '⚡ Productivity Suite',
    description: 'Tools to accelerate your business operations',
    priority: 3,
    items: [
      {
        id: 'workflows',
        title: 'Visual Workflows',
        description: 'Drag-and-drop business process design',
        icon: GitBranch,
        href: '/workflows',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Visual designer',
          'Multi-stage approvals',
          'Conditional logic',
          'SLA tracking'
        ]
      },
      {
        id: 'dashboards',
        title: 'Smart Dashboards',
        description: 'Real-time KPI monitoring',
        icon: BarChart,
        href: '/dashboards',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Drag-and-drop widgets',
          'Real-time updates',
          'Custom metrics',
          'Mobile responsive'
        ]
      },
      {
        id: 'reports',
        title: 'Report Builder',
        description: 'Self-service reporting platform',
        icon: FileText,
        href: '/reports',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Visual report designer',
          'Scheduled delivery',
          'Multi-format export',
          'Drill-down analysis'
        ]
      },
      {
        id: 'collaboration',
        title: 'Collaboration Hub',
        description: 'Team collaboration and communication',
        icon: Users,
        href: '/collaboration',
        status: 'Coming Q2',
        statusColor: 'yellow',
        available: false,
        bullets: [
          'Real-time messaging',
          'Document sharing',
          'Task management',
          'Video conferencing'
        ]
      }
    ]
  },
  {
    id: 'platform-core',
    title: '🏗️ Platform Foundation',
    description: 'Enterprise-grade platform capabilities',
    priority: 4,
    items: [
      {
        id: 'data-platform',
        title: 'Data Platform',
        description: 'Unified data management',
        icon: Database,
        href: '/data',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Data lake/warehouse',
          'ETL pipelines',
          'Master data management',
          'Data lineage'
        ]
      },
      {
        id: 'integration-hub',
        title: 'Integration Hub',
        description: 'Connect with any system',
        icon: Globe,
        href: '/integrations',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          '500+ connectors',
          'API management',
          'Event streaming',
          'iPaaS capabilities'
        ]
      },
      {
        id: 'security-center',
        title: 'Security Center',
        description: 'Enterprise security and compliance',
        icon: Shield,
        href: '/security',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Zero-trust architecture',
          'SOC2/ISO certified',
          'Encryption at rest/transit',
          'Audit logging'
        ]
      },
      {
        id: 'cloud-infrastructure',
        title: 'Cloud Infrastructure',
        description: 'Multi-cloud deployment options',
        icon: Cloud,
        href: '/infrastructure',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'AWS/Azure/GCP',
          'Auto-scaling',
          '99.99% SLA',
          'Global CDN'
        ]
      }
    ]
  },
  {
    id: 'industry-solutions',
    title: '🏢 Industry Solutions',
    description: 'Tailored solutions for specific industries',
    priority: 5,
    items: [
      {
        id: 'manufacturing',
        title: 'Manufacturing IQ',
        description: 'Smart factory operations',
        icon: Building,
        href: '/industries/manufacturing',
        status: 'Coming Q3',
        statusColor: 'blue',
        available: false,
        bullets: [
          'Production planning',
          'Quality control AI',
          'Predictive maintenance',
          'Supply chain integration'
        ]
      },
      {
        id: 'retail',
        title: 'Retail IQ',
        description: 'Omnichannel retail management',
        icon: ShoppingCart,
        href: '/industries/retail',
        status: 'Coming Q4',
        statusColor: 'gray',
        available: false,
        bullets: [
          'Inventory optimization',
          'Customer analytics',
          'Price optimization',
          'Store operations'
        ]
      },
      {
        id: 'finance',
        title: 'Finance IQ',
        description: 'Financial services platform',
        icon: Briefcase,
        href: '/industries/finance',
        status: 'Roadmap',
        statusColor: 'gray',
        available: false,
        bullets: [
          'Risk management',
          'Regulatory compliance',
          'Portfolio analytics',
          'Transaction monitoring'
        ]
      }
    ]
  },
  {
    id: 'governance',
    title: '🛡️ Governance & Compliance',
    description: 'Enterprise governance and risk management',
    priority: 6,
    items: [
      {
        id: 'compliance-manager',
        title: 'Compliance Manager',
        description: 'Regulatory compliance tracking',
        icon: Award,
        href: '/governance/compliance',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'Policy management',
          'Compliance dashboards',
          'Audit trails',
          'Risk assessments'
        ]
      },
      {
        id: 'access-control',
        title: 'Access Control',
        description: 'Role-based permissions',
        icon: Lock,
        href: '/governance/access',
        status: 'Active',
        statusColor: 'green',
        available: true,
        bullets: [
          'RBAC/ABAC',
          'Single sign-on',
          'MFA support',
          'Identity federation'
        ]
      },
      {
        id: 'audit-center',
        title: 'Audit Center',
        description: 'Complete audit management',
        icon: Target,
        href: '/governance/audit',
        status: 'Beta',
        statusColor: 'purple',
        available: true,
        bullets: [
          'Audit planning',
          'Evidence collection',
          'Finding tracking',
          'Remediation workflow'
        ]
      }
    ]
  }
];

/**
 * Get demo landing content
 * Shows all features for investor presentations
 */
export function getDemoLandingContent(): {
  bannerTagline: string;
  layers: LandingLayer[];
  showGoogleHero: boolean;
} {
  return {
    bannerTagline: demoBannerTagline,
    layers: demoLayers,
    showGoogleHero: true
  };
}
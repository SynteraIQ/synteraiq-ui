import { PERMISSIONS } from '@synteraiq/compliance-iq';
import {
  BookOpenCheck,
  ShieldCheck,
  Brain,
  TrendingUp,
  Building2,
  Grid3x3,
  MapPin,
  HardHat,
  MessageSquare,
  Workflow,
  FileCode,
  Shield,
  Eye,
  Plug,
  FileText,
  BarChart3
} from 'lucide-react';

// Define the ProductIQ interface
export interface ProductIQConfig {
  id: string;
  title: string;
  desc: string;
  bullets: string[];
  icon: React.ComponentType<any>;
  href: string;
  badge?: 'Active' | 'Coming Soon' | 'In Development';
  disabled?: boolean;
  size?: 'default' | 'large';
  category: 'product' | 'platform';
  layer?: 'productivity' | 'essentials' | 'integrations';
  // Permission requirements - if empty, visible to all
  requiredPermissions?: string | string[] | { AND?: string[]; OR?: string[] };
  // Priority for redirect logic (higher = higher priority)
  redirectPriority?: number;
  // If true, will be default landing for users with these permissions
  isDefaultLanding?: boolean;
}

// ProductIQ configurations with permission mappings
export const PRODUCT_IQ_CONFIG: ProductIQConfig[] = [
  // Product IQs
  {
    id: 'capex',
    title: 'CapExIQ — AI CapEx Approvals',
    desc: 'Streamlining requests, justifications, and approvals',
    bullets: ['AI CapEx Approvals with multi-level workflow'],
    icon: TrendingUp,
    href: '/finance/capex',
    badge: 'Active',
    disabled: false,
    size: 'large',
    category: 'product',
    requiredPermissions: {
      OR: [
        PERMISSIONS.CAPEX_PROJECT.READ,
        PERMISSIONS.CAPEX_PROJECT.CREATE,
        PERMISSIONS.CAPEX_PROJECT.UPLOAD,  // For AOP upload functionality
        PERMISSIONS.CAPEX_PROPOSAL.READ,
        PERMISSIONS.CAPEX_PROPOSAL.CREATE,
        PERMISSIONS.CAPEX_APPROVAL.READ,
        PERMISSIONS.CAPEX_APPROVAL.APPROVE,
      ]
    },
    redirectPriority: 3,
    isDefaultLanding: true, // Default for users with AOP/CapEx permissions
  },
  {
    id: 'field',
    title: 'FieldIQ — AI Field Engineer',
    desc: 'Automates troubleshooting and guides field ops in real time',
    bullets: ['AI Field Engineer for automated troubleshooting'],
    icon: MapPin,
    href: '/knowledge/ask?context=field',
    badge: 'Active',
    disabled: false,
    size: 'large',
    category: 'product',
    // No permissions required - available to all users
    redirectPriority: 1,
  },
  {
    id: 'knowledge',
    title: 'KnowledgeIQ - AI Governed Knowledge',
    desc: 'Curated by SMEs, delivered as trusted answers',
    bullets: ['AI Governed Knowledge with expert curation'],
    icon: BookOpenCheck,
    href: '/knowledge',
    badge: 'Active',
    disabled: false,
    size: 'large',
    category: 'product',
    requiredPermissions: { OR: [PERMISSIONS.KNOWLEDGE.READ, PERMISSIONS.KNOWLEDGE.CREATE] },
    redirectPriority: 2,
    isDefaultLanding: false,
  },
  {
    id: 'safety',
    title: 'SafetyIQ',
    desc: 'Monitor → Assess → Mitigate → Report',
    bullets: ['Safety compliance and incident management'],
    icon: HardHat,
    href: '/safety',
    badge: 'Coming Soon',
    disabled: true,
    size: 'large',
    category: 'product',
    // No permissions required as it's coming soon
    redirectPriority: 0,
  },

  // Platform Components - Layer 2: Productivity
  {
    id: 'chat',
    title: 'Chat',
    desc: 'Conversational AI interface',
    bullets: ['AI-powered conversations'],
    icon: MessageSquare,
    href: '/chat',
    badge: 'Coming Soon',
    disabled: true,
    category: 'platform',
    layer: 'productivity',
    redirectPriority: 1,
  },
  {
    id: 'workflows',
    title: 'Workflows',
    desc: 'Orchestrate tasks & approvals',
    bullets: ['Automated workflow management'],
    icon: Workflow,
    href: '/workflows',
    badge: 'Coming Soon',
    disabled: true,
    category: 'platform',
    layer: 'productivity',
    redirectPriority: 1,
  },
  {
    id: 'templates',
    title: 'Templates',
    desc: 'Prebuilt accelerators',
    bullets: ['Reusable templates and patterns'],
    icon: FileCode,
    href: '/templates',
    badge: 'Coming Soon',
    disabled: true,
    category: 'platform',
    layer: 'productivity',
    redirectPriority: 1,
  },
  // Platform Components - Layer 3: Platform Essentials
  {
    id: 'account',
    title: 'Account',
    desc: 'Organization management',
    bullets: ['Manage organization settings'],
    icon: Building2,
    href: '/account',
    badge: 'Active',
    disabled: false,
    category: 'platform',
    layer: 'essentials',
    requiredPermissions: PERMISSIONS.ACCOUNT.READ,
    redirectPriority: 1,
  },
  {
    id: 'departments',
    title: 'Departments',
    desc: 'Organize teams with reporting structures',
    bullets: ['Department hierarchy & team management'],
    icon: Building2,
    href: '/account/governance/departments',
    badge: 'Active',
    disabled: false,
    category: 'platform',
    layer: 'essentials',
    requiredPermissions: PERMISSIONS.DEPARTMENT.READ,
    redirectPriority: 1,
  },
  {
    id: 'workspaces',
    title: 'Workspaces',
    desc: 'Multi-tenant management',
    bullets: ['Isolated tenants for business units'],
    icon: Grid3x3,
    href: '/workspaces',
    badge: 'Active',
    disabled: false,
    category: 'platform',
    layer: 'essentials',
    requiredPermissions: PERMISSIONS.WORKSPACE.READ,
    redirectPriority: 1,
  },
  {
    id: 'governance',
    title: 'Governance',
    desc: 'RBAC, policies, audit',
    bullets: ['Access control & compliance'],
    icon: ShieldCheck,
    href: '/account/governance',
    badge: 'Active',
    disabled: false,
    category: 'platform',
    layer: 'essentials',
    requiredPermissions: {
      OR: [
        PERMISSIONS.ROLE.READ,
        PERMISSIONS.POLICY.READ,
        PERMISSIONS.USER.READ,
        PERMISSIONS.AUDIT.READ,
      ]
    },
    redirectPriority: 1,
  },
  {
    id: 'trust',
    title: 'Trust',
    desc: 'Validation, bias, compliance',
    bullets: ['Trust and validation framework'],
    icon: Shield,
    href: '/trust',
    badge: 'Coming Soon',
    disabled: true,
    category: 'platform',
    layer: 'essentials',
    redirectPriority: 1,
  },
  {
    id: 'monitor',
    title: 'Monitor',
    desc: 'Observability, performance, uptime',
    bullets: ['System monitoring and metrics'],
    icon: Eye,
    href: '/monitor',
    badge: 'Coming Soon',
    disabled: true,
    category: 'platform',
    layer: 'essentials',
    redirectPriority: 1,
  },
  // Platform Components - Layer 4: Integrations & Insights
  {
    id: 'connectors',
    title: 'Connectors',
    desc: 'Data sources, APIs, enterprise systems',
    bullets: ['System integrations'],
    icon: Plug,
    href: '/connectors',
    badge: 'Coming Soon',
    disabled: true,
    category: 'platform',
    layer: 'integrations',
    redirectPriority: 1,
  },
  {
    id: 'document-management',
    title: 'Document Management',
    desc: 'SharePoint, GDrive, Box',
    bullets: ['Document storage integrations'],
    icon: FileText,
    href: '/documents',
    badge: 'Coming Soon',
    disabled: true,
    category: 'platform',
    layer: 'integrations',
    redirectPriority: 1,
  },
  {
    id: 'insights',
    title: 'InsightsIQ',
    desc: 'Dashboards & analytics',
    bullets: ['Business intelligence and reporting'],
    icon: BarChart3,
    href: '/insights',
    badge: 'Coming Soon',
    disabled: true,
    category: 'platform',
    layer: 'integrations',
    redirectPriority: 1,
  },
];

// Helper function to get user's primary landing page
export function getUserPrimaryLanding(userPermissions: string[]): string | null {
  // Special case: Direct to AOP page if user has project upload permission
  if (userPermissions.includes(PERMISSIONS.CAPEX_PROJECT.UPLOAD)) {
    return '/finance/capex/aop';
  }

  // Filter products user has access to
  const accessibleProducts = PRODUCT_IQ_CONFIG.filter(product => {
    if (product.disabled) return false;
    if (!product.requiredPermissions) return true;

    return hasProductPermission(userPermissions, product.requiredPermissions);
  });

  // Sort by redirect priority and find first with isDefaultLanding
  const sortedProducts = accessibleProducts.sort((a, b) =>
    (b.redirectPriority || 0) - (a.redirectPriority || 0)
  );

  // Find first product marked as default landing
  const defaultLanding = sortedProducts.find(p => p.isDefaultLanding);

  if (defaultLanding) {
    return defaultLanding.href;
  }

  // Otherwise, return the highest priority accessible product
  return sortedProducts.length > 0 ? sortedProducts[0].href : null;
}

// Helper function to check if user has permission for a product
export function hasProductPermission(
  userPermissions: string[],
  requirement?: string | string[] | { AND?: string[]; OR?: string[] }
): boolean {
  if (!requirement) return true;

  // Single permission string
  if (typeof requirement === 'string') {
    return userPermissions.includes(requirement);
  }

  // Array of permissions (OR logic)
  if (Array.isArray(requirement)) {
    return requirement.some(perm => userPermissions.includes(perm));
  }

  // Complex requirement object
  if (typeof requirement === 'object') {
    // AND logic
    if (requirement.AND) {
      return requirement.AND.every(perm => userPermissions.includes(perm));
    }

    // OR logic
    if (requirement.OR) {
      return requirement.OR.some(perm => userPermissions.includes(perm));
    }
  }

  return false;
}

// Get filtered ProductIQs based on user permissions
export function getFilteredProductIQs(userPermissions: string[]) {
  const filtered = PRODUCT_IQ_CONFIG.filter(product => {
    // Always show Coming Soon products (they're disabled anyway)
    if (product.disabled && product.badge === 'Coming Soon') {
      return true;
    }

    // Check permissions
    return hasProductPermission(userPermissions, product.requiredPermissions);
  });

  // Group by category
  const products = filtered.filter(p => p.category === 'product');
  const platform = filtered.filter(p => p.category === 'platform');

  return { products, platform };
}

// Quick actions configuration based on permissions
export function getFilteredQuickActions(userPermissions: string[], accountSlug: string) {
  const allQuickActions = [
    // KnowledgeIQ quick actions
    {
      id: 'open-knowledge',
      label: '📚 Open KnowledgeIQ',
      href: `${accountSlug}/knowledge`,
      userPrompt: 'Open KnowledgeIQ',
      description: 'Access document management',
      requiredPermissions: { OR: [PERMISSIONS.KNOWLEDGE.READ, PERMISSIONS.KNOWLEDGE.CREATE] },
    },
    {
      id: 'upload-document',
      label: '⬆️ Upload Document',
      href: `${accountSlug}/knowledge/upload`,
      userPrompt: 'Upload a new document',
      description: 'Add documents to KnowledgeIQ',
      requiredPermissions: PERMISSIONS.KNOWLEDGE.CREATE,
    },
    {
      id: 'knowledge-search',
      label: '🔍 Search Documents',
      href: `${accountSlug}/knowledge/search`,
      userPrompt: 'Search documents',
      description: 'Find information in KnowledgeIQ',
      requiredPermissions: PERMISSIONS.KNOWLEDGE.READ,
    },
    // CapEx quick actions
    {
      id: 'go-to-capex',
      label: '💰 Go to CapEx',
      href: `${accountSlug}/finance/capex`,
      userPrompt: 'Take me to the CapEx page',
      description: 'Navigate to Capital Expenditure management',
      requiredPermissions: {
        OR: [
          PERMISSIONS.CAPEX_PROJECT.READ,
          PERMISSIONS.CAPEX_PROPOSAL.READ,
          PERMISSIONS.CAPEX_APPROVAL.READ,
        ]
      },
    },
    {
      id: 'view-proposals',
      label: '📋 View Proposals',
      href: `${accountSlug}/finance/capex/proposals`,
      userPrompt: 'Show me all proposals',
      description: 'Browse all CapEx proposals',
      requiredPermissions: PERMISSIONS.CAPEX_PROPOSAL.READ,
    },
    {
      id: 'create-proposal',
      label: '➕ Create Proposal',
      href: `${accountSlug}/finance/capex/proposals/create`,
      userPrompt: 'Create a new proposal',
      description: 'Start a new CapEx proposal',
      requiredPermissions: PERMISSIONS.CAPEX_PROPOSAL.CREATE,
    },
    {
      id: 'upload-aop',
      label: '📊 AOP Upload',
      href: `${accountSlug}/finance/capex/aop`,
      userPrompt: 'Upload AOP file',
      description: 'Upload Annual Operating Plan',
      requiredPermissions: PERMISSIONS.CAPEX_PROJECT.UPLOAD,
    },
    // Always available
    {
      id: 'help',
      label: '❓ Get Help',
      userPrompt: 'How can I get started with SynteraIQ?',
      description: 'Get help and guidance',
      // No permissions required
    },
  ];

  return allQuickActions.filter(action => {
    // No permissions required - always show
    if (!action.requiredPermissions) return true;

    return hasProductPermission(userPermissions, action.requiredPermissions);
  });
}
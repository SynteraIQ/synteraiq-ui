import { PERMISSIONS } from '@synteraiq/compliance-iq';
import {
  BookOpenCheck,
  ShieldCheck,
  Brain,
  TrendingUp,
  Building2,
  Grid3x3,
  MapPin,
  HardHat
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
    id: 'knowledge',
    title: 'KnowledgeIQ',
    desc: 'Upload → Ask → Feedback → Assure → Recommend',
    bullets: ['End-to-end document intelligence with AI quality assurance'],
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
    id: 'capex',
    title: 'CapExIQ',
    desc: 'Upload → Proposal → Review → Approve',
    bullets: ['CapEx workflow with multi-level approvals and audit trail'],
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
    title: 'FieldIQ',
    desc: 'Plan → Execute → Track → Report',
    bullets: ['Digital field operations with real-time tracking'],
    icon: MapPin,
    href: '/field',
    badge: 'Coming Soon',
    disabled: true,
    size: 'large',
    category: 'product',
    // No permissions required as it's coming soon
    redirectPriority: 0,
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

  // Platform Components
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
    requiredPermissions: PERMISSIONS.ACCOUNT.READ,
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
    requiredPermissions: PERMISSIONS.WORKSPACE.READ,
    redirectPriority: 1,
  },
  {
    id: 'governance',
    title: 'Governance',
    desc: 'RBAC, Policies, Audit',
    bullets: ['Access control & compliance'],
    icon: ShieldCheck,
    href: '/account/governance',
    badge: 'Active',
    disabled: false,
    category: 'platform',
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
/**
 * Playbook Navigation Configuration
 * 
 * Defines sub-modules and smart landing routes for each playbook
 */

export interface PlaybookSubModule {
  id: string;
  label: string;
  route: string;
  icon?: string;
  requiredPermission?: string;
  description?: string;
}

export interface PlaybookNavigationConfig {
  slug: string;
  name: string;
  subModules: PlaybookSubModule[];
  defaultRoute: string; // Default landing for most users
  adminRoute?: string; // Override for admins
}

export const playbookNavigationConfig: Record<string, PlaybookNavigationConfig> = {
  'capex': {
    slug: 'capex',
    name: 'CapExIQ',
    subModules: [
      {
        id: 'aop',
        label: 'AOP Upload',
        route: '/finance/capex/aop',
        icon: 'file-up',
        requiredPermission: 'capex.aop.upload',
        description: 'Upload annual operating plans'
      },
      {
        id: 'projects',
        label: 'Projects',
        route: '/finance/capex/projects',
        icon: 'folder-kanban',
        description: 'Track capital investments'
      },
      {
        id: 'proposals',
        label: 'Proposals',
        route: '/finance/capex/proposals',
        icon: 'file-text',
        requiredPermission: 'capex.proposals.read',
        description: 'Create and manage proposals'
      },
      {
        id: 'approvals',
        label: 'Approvals',
        route: '/finance/capex/approvals',
        icon: 'check-circle',
        requiredPermission: 'capex.approvals.read',
        description: 'Review and approve requests'
      }
    ],
    defaultRoute: '/finance/capex/proposals', // Most users go to proposals
    adminRoute: '/finance/capex' // Admins see landing page
  },
  
  'knowledge': {
    slug: 'knowledge',
    name: 'KnowledgeIQ',
    subModules: [
      {
        id: 'upload',
        label: 'Upload',
        route: '/knowledge/upload',
        icon: 'upload',
        requiredPermission: 'knowledge.documents.upload',
        description: 'Upload and ingest documents'
      },
      {
        id: 'ask',
        label: 'Ask',
        route: '/knowledge/ask',
        icon: 'message-circle',
        description: 'Ask questions about documents'
      },
      {
        id: 'search',
        label: 'Search',
        route: '/knowledge/search',
        icon: 'search',
        description: 'Search across all documents'
      },
      {
        id: 'documents',
        label: 'Library',
        route: '/knowledge/documents-library',
        icon: 'book',
        description: 'Browse document library'
      }
    ],
    defaultRoute: '/knowledge/ask', // Everyone goes to Ask
    adminRoute: '/knowledge' // Admins see landing page with upload
  },
  
  'field': {
    slug: 'field',
    name: 'FieldIQ',
    subModules: [
      {
        id: 'ask',
        label: 'Ask',
        route: '/engineering/field/ask',
        icon: 'message-circle',
        description: 'Ask technical questions'
      },
      {
        id: 'upload',
        label: 'Upload',
        route: '/engineering/field/upload',
        icon: 'upload',
        requiredPermission: 'field.documents.upload',
        description: 'Upload field documents'
      }
    ],
    defaultRoute: '/engineering/field/ask', // Everyone goes to Ask
    adminRoute: '/engineering/field' // Admins see landing page
  }
};

/**
 * Get the smart landing route for a playbook based on user permissions
 */
export function getPlaybookLandingRoute(
  playbookSlug: string,
  userPermissions: string[] = [],
  isAdmin: boolean = false
): string {
  const config = playbookNavigationConfig[playbookSlug];
  
  if (!config) {
    // Fallback if no config exists
    return '';
  }
  
  // Admins see the landing page (overview with all modules)
  if (isAdmin && config.adminRoute) {
    return config.adminRoute;
  }
  
  // Regular users get smart default (most common use case)
  return config.defaultRoute;
}

/**
 * Get sub-modules for a playbook, filtered by permissions
 */
export function getPlaybookSubModules(
  playbookSlug: string,
  userPermissions: string[] = []
): PlaybookSubModule[] {
  const config = playbookNavigationConfig[playbookSlug];
  
  if (!config) {
    return [];
  }
  
  // Return all sub-modules (UI will gray out if no permission)
  return config.subModules;
}

/**
 * Check if user has permission for a sub-module
 */
export function hasSubModulePermission(
  subModule: PlaybookSubModule,
  userPermissions: string[]
): boolean {
  // If no permission required, it's available to everyone
  if (!subModule.requiredPermission) {
    return true;
  }
  
  // Check if user has the required permission
  return userPermissions.includes(subModule.requiredPermission);
}


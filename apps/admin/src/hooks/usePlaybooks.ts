/**
 * Mock implementation of playbooks hooks
 * TODO: Replace with real implementation when backend is ready
 */

import { useMemo } from 'react';

interface Playbook {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  playbook_type: 'standard_product' | 'custom';
  route_base?: string;
  navigation?: {
    sub_modules?: Array<{
      id: string;
      label: string;
      route: string;
      description?: string;
      required_permission?: string;
    }>;
  };
}

const MOCK_PLAYBOOKS = [
  {
    id: '1',
    slug: 'capex',
    name: 'AI CapEx Assistant',
    description: 'AI-powered capital expenditure management',
    icon: 'trending-up',
    domain: 'Finance',
    category: 'capital_expenditure',
    route_base: 'finance/capex',
    navigation: {
      route_base: 'finance/capex',
      default_route: '/finance/capex',
      sub_modules: [
        { id: 'upload', label: 'Upload', route: '/finance/capex/upload', required_permission: 'capex.create', description: 'Upload CapEx documents for AI processing' },
        { id: 'library', label: 'Library', route: '/finance/capex/library', required_permission: 'capex.read', description: 'Browse CapEx policies, templates, and guidelines' },
        { id: 'ask', label: 'Ask', route: '/finance/capex/ask', required_permission: 'capex.read', description: 'Ask questions about CapEx' },
        { id: 'aop', label: 'AOP Upload', route: '/finance/capex/aop', required_permission: 'capex.read', description: 'Upload annual operating plans' },
        { id: 'projects', label: 'Projects', route: '/finance/capex/projects', required_permission: 'capex.read', description: 'Track capital investment projects' },
        { id: 'proposals', label: 'Proposals', route: '/finance/capex/proposals', required_permission: 'capex.read', description: 'Create and manage proposals' },
        { id: 'approvals', label: 'Approvals', route: '/finance/capex/approvals', required_permission: 'capex.approval.read', description: 'Review and approve proposals' },
        { id: 'insights', label: 'AI Insights', route: '/finance/capex/analytics', required_permission: 'capex.read', description: 'CapEx analytics and insights' }
      ]
    } as any,
    version: '1.0.0',
    playbook_type: 'standard_product'
  },
  {
    id: '2',
    slug: 'field',
    name: 'AI Field Engineer',
    description: 'AI-powered field operations guidance',
    icon: 'map-pin',
    domain: 'Engineering',
    category: 'field_operations',
    route_base: 'engineering/field',
    navigation: {
      route_base: 'engineering/field',
      default_route: '/engineering/field',
      sub_modules: [
        { id: 'upload', label: 'Upload', route: '/engineering/field/upload', required_permission: 'field.create', description: 'Upload field documents for AI processing' },
        { id: 'library', label: 'Library', route: '/engineering/field/library', required_permission: 'field.read', description: 'Browse field procedures, safety docs, and manuals' },
        { id: 'ask', label: 'Ask', route: '/engineering/field/ask', required_permission: 'field.read', description: 'Ask questions about field operations' },
        { id: 'insights', label: 'AI Insights', route: '/engineering/field/analytics', required_permission: 'field.read', description: 'Field operations analytics and insights' }
      ]
    } as any,
    version: '1.0.0',
    playbook_type: 'standard_product'
  },
  {
    id: '3',
    slug: 'knowledge',
    name: 'AI Governed Knowledge',
    description: 'AI-powered knowledge management',
    icon: 'book-open',
    domain: 'Knowledge',
    category: 'knowledge_management',
    route_base: 'knowledge',
    navigation: {
      route_base: 'knowledge',
      default_route: '/knowledge',
      sub_modules: [
        { id: 'upload', label: 'Upload', route: '/knowledge/upload', required_permission: 'knowledge.create', description: 'Upload documents to knowledge base' },
        { id: 'library', label: 'Library', route: '/knowledge/library', required_permission: 'knowledge.read', description: 'Browse and manage your document library' },
        { id: 'ask', label: 'Ask', route: '/knowledge/ask', required_permission: 'knowledge.read', description: 'Ask questions from your knowledge base' },
        { id: 'search', label: 'Search', route: '/knowledge/search', required_permission: 'knowledge.read', description: 'Advanced search across all documents' },
        { id: 'insights', label: 'AI Insights', route: '/knowledge/analytics', required_permission: 'knowledge.read', description: 'Knowledge analytics and usage insights' }
      ]
    } as any,
    version: '1.0.0',
    playbook_type: 'standard_product'
  }
];

export function useAccountPlaybooks(accountId?: string) {
  const playbooks = useMemo(() => {
    if (!accountId) return [];
    return MOCK_PLAYBOOKS as any;
  }, [accountId]);

  return {
    playbooks,
    loading: false,
    error: null
  };
}

export function useWorkspacePlaybooks(workspaceId?: string) {
  const playbooks = useMemo(() => {
    if (!workspaceId) return [];
    // In workspace context, return all playbooks (mock: assume all enabled)
    return MOCK_PLAYBOOKS as any;
  }, [workspaceId]);

  return {
    playbooks,
    loading: false,
    error: null
  };
}

export function usePlaybooks() {
  return {
    playbooks: MOCK_PLAYBOOKS as any,
    loading: false,
    error: null
  };
}


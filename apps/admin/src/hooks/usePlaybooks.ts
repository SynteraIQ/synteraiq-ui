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
        { id: 'library', label: 'Library', route: '/finance/capex/library' },
        { id: 'ask', label: 'Ask', route: '/finance/capex/ask' },
        { id: 'insights', label: 'AI Insights', route: '/finance/capex/analytics' }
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
        { id: 'ask', label: 'Ask', route: '/engineering/field/ask' },
        { id: 'insights', label: 'AI Insights', route: '/engineering/field/analytics' }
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
        { id: 'upload', label: 'Upload', route: '/knowledge/upload' },
        { id: 'ask', label: 'Ask', route: '/knowledge/ask' },
        { id: 'search', label: 'Search', route: '/knowledge/search' },
        { id: 'library', label: 'Library', route: '/knowledge/library' }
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


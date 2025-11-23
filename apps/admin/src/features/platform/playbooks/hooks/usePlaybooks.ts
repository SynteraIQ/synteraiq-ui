/**
 * Real implementation of playbooks hooks
 * Fetches playbooks from backend API
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export interface Playbook {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  color?: string;
  playbook_type: 'standard_product' | 'custom';
  route_base?: string;
  version: string;
  code: string;
  domain: string;
  status: string;
  is_custom: boolean;
  manifest?: any;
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

export function useAccountPlaybooks(accountId?: string) {
  const { data, isLoading, error } = useQuery<{ success: boolean; data: Playbook[] }>({
    queryKey: ['playbooks', 'account', accountId],
    queryFn: async () => {
      const response = await fetchClient('/core/playbooks');
      if (!response.ok) {
        throw new Error('Failed to fetch playbooks');
      }
      return await response.json();
    },
    enabled: !!accountId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Transform backend playbooks to match expected format
  const playbooks: Playbook[] = (data?.data || []).map((pb): Playbook => {
    // Parse manifest if it's a string (shouldn't be, but defensive)
    const manifest = typeof pb.manifest === 'string' ? JSON.parse(pb.manifest) : pb.manifest;
    
    console.log('[usePlaybooks] Transforming playbook:', {
      code: pb.code,
      slug: pb.code?.replace('-iq', ''),
      'manifest?.navigation?.route_base': manifest?.navigation?.route_base,
      'manifest?.navigation?.icon': manifest?.navigation?.icon,
      manifest: manifest
    });
    
    // Ensure route_base doesn't include the code suffix
    const routeBase = manifest?.navigation?.route_base || pb.code;
    const cleanRouteBase = routeBase === 'capex-iq' ? 'finance/capex' : routeBase;
    
    return {
      ...pb,
      slug: pb.code?.replace('-iq', '') || pb.code, // capex-iq → capex
      playbook_type: pb.is_custom ? 'custom' : 'standard_product',
      icon: manifest?.navigation?.icon || 'trending-up',
      route_base: cleanRouteBase,  // Ensure proper route
      navigation: manifest?.navigation,
      manifest: manifest
    };
  });

  return {
    playbooks,
    loading: isLoading,
    error
  };
}

export function useWorkspacePlaybooks(workspaceId?: string) {
  const { data, isLoading, error } = useQuery<{ success: boolean; data: Playbook[] }>({
    queryKey: ['playbooks', 'workspace', workspaceId],
    queryFn: async () => {
      const params = workspaceId ? `?workspace_id=${workspaceId}` : '';
      const response = await fetchClient(`/core/playbooks${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch playbooks');
      }
      return await response.json();
    },
    enabled: !!workspaceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Transform backend playbooks to match expected format
  const playbooks: Playbook[] = (data?.data || []).map((pb): Playbook => {
    // Parse manifest if it's a string (shouldn't be, but defensive)
    const manifest = typeof pb.manifest === 'string' ? JSON.parse(pb.manifest) : pb.manifest;
    
    return {
      ...pb,
      slug: pb.code?.replace('-iq', '') || pb.code,
      playbook_type: pb.is_custom ? 'custom' : 'standard_product',
      icon: manifest?.navigation?.icon || 'trending-up',
      route_base: manifest?.navigation?.route_base || pb.code,
      navigation: manifest?.navigation,
      manifest: manifest
    };
  });

  return {
    playbooks,
    loading: isLoading,
    error
  };
}

export function usePlaybooks() {
  const { data, isLoading, error } = useQuery<{ success: boolean; data: Playbook[] }>({
    queryKey: ['playbooks'],
    queryFn: async () => {
      const response = await fetchClient('/core/playbooks');
      if (!response.ok) {
        throw new Error('Failed to fetch playbooks');
      }
      return await response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Transform backend playbooks to match expected format
  const playbooks: Playbook[] = (data?.data || []).map((pb): Playbook => {
    // Parse manifest if it's a string (shouldn't be, but defensive)
    const manifest = typeof pb.manifest === 'string' ? JSON.parse(pb.manifest) : pb.manifest;
    
    return {
      ...pb,
      slug: pb.code?.replace('-iq', '') || pb.code,
      playbook_type: pb.is_custom ? 'custom' : 'standard_product',
      icon: manifest?.navigation?.icon || 'trending-up',
      route_base: manifest?.navigation?.route_base || pb.code,
      navigation: manifest?.navigation,
      manifest: manifest
    };
  });

  return {
    playbooks,
    loading: isLoading,
    error
  };
}


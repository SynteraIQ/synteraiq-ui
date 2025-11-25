import type { BusinessRoleScope } from '../../../../platform/business-roles/model/types';

export type ResolverCode = 'role' | 'source' | 'donors' | 'strategic';

export const inferResolverFromScope = (
  scope?: BusinessRoleScope
): ResolverCode => {
  switch (scope) {
    case 'department':
    case 'project':
      return 'source';
    case 'account':
    case 'workspace':
    default:
      return 'strategic';
  }
};


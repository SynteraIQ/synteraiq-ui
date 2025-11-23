'use client';

import { useState } from 'react';
import {
  Badge,
  Card,
  Input,
  cn
} from '@synteraiq/design-system';
import {
  Shield,
  Search,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import { usePermissionCatalog } from '../hooks/use-permission-catalog';
import type { Permission } from '../model/permission-catalog-types';

export function PermissionsCatalog() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const {
    isLoading,
    error,
    sortedCategories,
    allPermissions,
    searchPermissions,
    getPermissionByKey,
    getDependentPermissions,
    getImpliedPermissions,
  } = usePermissionCatalog();

  // Filter permissions based on search
  const filteredPermissions = searchQuery
    ? searchPermissions(searchQuery)
    : selectedCategory
      ? sortedCategories.find(c => c.key === selectedCategory)?.permissions || []
      : allPermissions;


  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Loading permissions catalog...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-4" />
          <p className="text-sm text-destructive">Failed to load permissions catalog</p>
          <p className="text-xs text-muted-foreground mt-2">
            {error instanceof Error ? error.message : 'An error occurred'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search permissions by name, key, or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Permission Categories */}
      <div className="space-y-4">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 pb-2 border-b">
            <Badge
              variant={!selectedCategory ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setSelectedCategory(null)}
            >
              All ({allPermissions.length})
            </Badge>
            {sortedCategories.map(category => (
              <Badge
                key={category.key}
                variant={selectedCategory === category.key ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => setSelectedCategory(category.key)}
              >
                {category.group} ({category.permissions.length})
              </Badge>
            ))}
          </div>

          {/* Permissions List */}
          <div className="grid gap-2">
            {filteredPermissions.map(permission => (
              <PermissionCard
                key={permission.key}
                permission={permission}
                getDependentPermissions={getDependentPermissions}
                getImpliedPermissions={getImpliedPermissions}
              />
            ))}
          </div>
      </div>

      {/* Summary Stats */}
      {filteredPermissions.length === 0 && (
        <div className="text-center py-8">
          <Shield className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">
            No permissions found matching your criteria
          </p>
        </div>
      )}
    </div>
  );
}

// Permission Card Component
interface PermissionCardProps {
  permission: Permission;
  getDependentPermissions: (key: string) => Permission[];
  getImpliedPermissions: (key: string) => Permission[];
  compact?: boolean;
}

function PermissionCard({
  permission,
  getDependentPermissions,
  getImpliedPermissions,
  compact = false
}: PermissionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const dependents = getDependentPermissions(permission.id || permission.key || '');
  const implies = getImpliedPermissions(permission.id || permission.key || '');

  return (
    <Card
      className={cn(
        "p-3 transition-all",
        compact ? "p-2" : "p-3"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <span className={cn(
              "font-medium",
              compact ? "text-sm" : "text-base"
            )}>
              {permission.name}
            </span>
            <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
              {permission.id || permission.key}
            </code>
          </div>

          {!compact && (
            <p className="text-xs text-muted-foreground">
              {permission.description}
            </p>
          )}

          {/* Dependencies and Implications */}
          {!compact && ((permission.dependencies?.length || 0) > 0 || implies.length > 0) && (
            <div className="flex flex-wrap gap-2 mt-2">
              {(permission.dependencies?.length || 0) > 0 && (
                <Badge variant="outline" className="text-xs">
                  Requires: {permission.dependencies?.join(', ')}
                </Badge>
              )}
              {(permission.implies?.length || 0) > 0 && (
                <Badge variant="outline" className="text-xs">
                  Implies: {permission.implies?.join(', ')}
                </Badge>
              )}
            </div>
          )}

          {/* Expandable section for dependent permissions */}
          {!compact && dependents.length > 0 && (
            <div className="mt-2">
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-xs text-primary hover:underline flex items-center gap-1"
              >
                <ChevronRight className={cn(
                  "h-3 w-3 transition-transform",
                  expanded && "rotate-90"
                )} />
                {dependents.length} permission{dependents.length !== 1 ? 's' : ''} depend on this
              </button>
              {expanded && (
                <div className="mt-2 ml-4 space-y-1">
                  {dependents.map(dep => (
                    <div key={dep.key} className="text-xs text-muted-foreground">
                      • {dep.name} ({dep.key})
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
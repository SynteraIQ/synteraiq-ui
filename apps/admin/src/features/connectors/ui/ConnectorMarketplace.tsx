/**
 * Connector Marketplace Component
 * 
 * Browse and discover available connectors
 */

'use client';

import React, { useState } from 'react';
import { useFetchConnectorDefinitions, useFetchConnectorInstances } from '../api';
import { ConnectorCard } from './ConnectorCard';
import { Input, Tabs, TabsList, TabsTrigger } from '@synteraiq/design-system';
import { Search, Loader2 } from 'lucide-react';
import type { ConnectorDefinition } from '../model/types';

interface ConnectorMarketplaceProps {
  accountId: string;
  workspaceId?: string;
  onConnectConnector?: (connector: ConnectorDefinition) => void;
  onConfigureConnector?: (connector: ConnectorDefinition) => void;
}

const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'Communication', label: 'Communication' },
  { value: 'Cloud Storage', label: 'Cloud Storage' },
  { value: 'CRM', label: 'CRM' },
  { value: 'ERP', label: 'ERP' },
  { value: 'Database', label: 'Database' },
  { value: 'Analytics', label: 'Analytics' },
  { value: 'Project Management', label: 'Project Management' },
];

export function ConnectorMarketplace({
  accountId,
  workspaceId,
  onConnectConnector,
  onConfigureConnector,
}: ConnectorMarketplaceProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: connectors, isLoading: isLoadingConnectors } = useFetchConnectorDefinitions(selectedCategory);
  const { data: instances } = useFetchConnectorInstances(accountId, workspaceId);

  // Filter connectors by search query
  const filteredConnectors = React.useMemo(() => {
    if (!connectors) return [];
    
    if (!searchQuery) return connectors;
    
    const query = searchQuery.toLowerCase();
    return connectors.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query) ||
        c.provider.toLowerCase().includes(query)
    );
  }, [connectors, searchQuery]);

  // Check which connectors are installed
  const installedConnectorIds = React.useMemo(() => {
    if (!instances) return new Set<string>();
    return new Set(instances.map((i) => i.connector_definition_id));
  }, [instances]);

  if (isLoadingConnectors) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Connector Marketplace</h1>
        <p className="text-muted-foreground mt-2">
          Connect with external systems and automate your workflows
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search connectors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Categories */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="w-full justify-start overflow-x-auto">
            {CATEGORIES.map((category) => (
              <TabsTrigger key={category.value} value={category.value}>
                {category.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Results Count */}
      <div className="text-sm text-muted-foreground">
        {filteredConnectors.length} connector{filteredConnectors.length !== 1 ? 's' : ''} found
      </div>

      {/* Connector Grid */}
      {filteredConnectors.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No connectors found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredConnectors.map((connector) => (
            <ConnectorCard
              key={connector.id}
              connector={connector}
              isInstalled={installedConnectorIds.has(connector.id)}
              onConnect={onConnectConnector}
              onConfigure={onConfigureConnector}
            />
          ))}
        </div>
      )}
    </div>
  );
}


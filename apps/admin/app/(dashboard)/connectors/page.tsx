/**
 * Connectors Page - ChatGPT-style UI
 * Mimics the clean, modern connector management interface
 */

'use client';

import React, { useState } from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { Plus, Zap, MoreHorizontal, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useFetchConnectorInstances } from '@/src/features/connectors/api/use-fetch-connector-instances';
import { useFetchConnectorDefinitions } from '@/src/features/connectors/api/use-fetch-connector-definitions';

// Simple Toggle Switch Component
function Toggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        checked ? 'bg-blue-600' : 'bg-gray-200'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function ConnectorsPage() {
  const [activeTab, setActiveTab] = useState<'available' | 'drafts'>('available');
  
  // Fetch user's active connections
  const { data: instances, isLoading: instancesLoading } = useFetchConnectorInstances();
  
  // Fetch available connectors
  const { data: definitions, isLoading: definitionsLoading } = useFetchConnectorDefinitions();

  // Active/synced connectors
  const syncedConnectors = instances?.filter(instance => instance.status === 'active') || [];
  
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-semibold mb-2">Connectors</h1>
      </div>

      {/* Synced Connectors Section */}
      {syncedConnectors.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Synced connectors</h2>
          
          {/* Info Banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
            <Zap className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-900">
              <span>Syncing is enabled for these connectors. </span>
              <Link href="/connectors/connections" className="underline hover:no-underline">
                Learn more
              </Link>
            </div>
          </div>

          {/* Synced Connector Cards */}
          <div className="space-y-3">
            {syncedConnectors.map((instance) => (
              <Card key={instance.id} className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* Icon */}
                    <div className="w-12 h-12 rounded-lg bg-white border flex items-center justify-center text-2xl">
                      {instance.definition?.icon || '🔌'}
                    </div>
                    
                    {/* Info */}
                    <div>
                      <h3 className="font-semibold text-base">
                        {instance.definition?.name || instance.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {instance.definition?.description || 'Sync your data'}
                      </p>
                    </div>
                  </div>

                  {/* Action Button */}
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/connectors/connections?instance=${instance.id}`}>
                      <Zap className="w-4 h-4 mr-2" />
                      Manage Sync
                    </Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Available Connectors Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Connectors</h2>
            <p className="text-sm text-gray-600 mt-1">
              Manage which apps users in this workspace can connect to.{' '}
              <Link href="/connectors/marketplace" className="underline hover:no-underline">
                Learn more
              </Link>
            </p>
          </div>
          
          {/* Create Button */}
          <Button variant="outline" size="sm" asChild>
            <Link href="/connectors/marketplace">
              Create
            </Link>
          </Button>
        </div>

        {/* Tabs */}
        <div className="border-b">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('available')}
              className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'available'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Available
            </button>
            <button
              onClick={() => setActiveTab('drafts')}
              className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'drafts'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Drafts
            </button>
          </div>
        </div>

        {/* Connector List */}
        {activeTab === 'available' && (
          <div className="space-y-0 divide-y">
            {definitionsLoading ? (
              <div className="text-center py-8 text-gray-500">Loading connectors...</div>
            ) : definitions && definitions.length > 0 ? (
              definitions.map((connector) => {
                const isEnabled = instances?.some(
                  (inst) => inst.connector_definition_id === connector.id && inst.status === 'active'
                );

                return (
                  <div
                    key={connector.id}
                    className="flex items-center justify-between py-4 group hover:bg-gray-50 px-4 -mx-4 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      {/* Icon */}
                      <div className="w-12 h-12 rounded-lg bg-white border flex items-center justify-center text-2xl flex-shrink-0">
                        {connector.icon || '🔌'}
                      </div>
                      
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-base">{connector.name}</h3>
                        <p className="text-sm text-gray-600 truncate">{connector.description}</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                      {/* More Options */}
                      <button
                        className="opacity-0 group-hover:opacity-100 p-2 hover:bg-gray-100 rounded-lg transition-opacity"
                        onClick={() => {
                          // Handle more options
                        }}
                      >
                        <MoreHorizontal className="w-5 h-5 text-gray-600" />
                      </button>

                      {/* Toggle Switch */}
                      <Toggle
                        checked={!!isEnabled}
                        onChange={(checked: boolean) => {
                          if (!checked && isEnabled) {
                            // Disable connector
                          } else if (checked && !isEnabled) {
                            // Enable connector - redirect to setup
                            window.location.href = `/connectors/marketplace?connector=${connector.slug}`;
                          }
                        }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 space-y-3">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-gray-600">No connectors available yet</p>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/connectors/marketplace">
                    <Plus className="w-4 h-4 mr-2" />
                    Browse Marketplace
                  </Link>
                </Button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'drafts' && (
          <div className="text-center py-12 space-y-3">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-gray-600">No draft connectors</p>
            <p className="text-sm text-gray-500">
              Draft connectors will appear here when you create custom integrations
            </p>
          </div>
        )}
      </div>

      {/* Bottom Info Section */}
      <div className="border-t pt-6">
        <div className="bg-gray-50 rounded-lg p-6 space-y-4">
          <h3 className="font-semibold">Advanced Integration Options</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/connectors/workflows"
              className="p-4 bg-white border rounded-lg hover:shadow-sm transition-shadow"
            >
              <div className="text-2xl mb-2">🔄</div>
              <p className="font-medium text-sm mb-1">Node-RED</p>
              <p className="text-xs text-gray-600">Visual workflow editor</p>
            </Link>
            
            <Link
              href="/connectors/n8n"
              className="p-4 bg-white border rounded-lg hover:shadow-sm transition-shadow"
            >
              <div className="text-2xl mb-2">⚡</div>
              <p className="font-medium text-sm mb-1">n8n Studio</p>
              <p className="text-xs text-gray-600">Workflow automation</p>
            </Link>
            
            <Link
              href="/connectors/mcp"
              className="p-4 bg-white border rounded-lg hover:shadow-sm transition-shadow"
            >
              <div className="text-2xl mb-2">🔌</div>
              <p className="font-medium text-sm mb-1">MCP Protocol</p>
              <p className="text-xs text-gray-600">AI-powered tools</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Connectors Page - ChatGPT Style UI with MCP Backend
 * Clean, simple, modern design with working MCP integration
 */

'use client';

import React, { useState } from 'react';
import { Button } from '@synteraiq/design-system';
import { Plus, Zap, MoreHorizontal, AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';

// Simple Toggle Component
function Toggle({ 
  checked, 
  onChange,
  disabled = false 
}: { 
  checked: boolean; 
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      } ${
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

// Available connectors (hardcoded marketplace)
const AVAILABLE_CONNECTORS = [
  {
    id: 's3',
    name: 'AWS S3',
    slug: 's3',
    description: 'Cloud storage for file uploads, downloads, and management',
    icon: '☁️',
    server_type: 's3',
    category: 'Storage'
  },
  {
    id: 'slack-webhook',
    name: 'Slack (Webhook)',
    slug: 'slack-webhook',
    description: 'Simple Slack notifications - No OAuth required, 30 sec setup',
    icon: '🎣',
    server_type: 'slack-webhook',
    category: 'Communication'
  },
  {
    id: 'slack',
    name: 'Slack (Full API)',
    slug: 'slack',
    description: 'Complete Slack integration with bot token',
    icon: '💬',
    server_type: 'slack',
    category: 'Communication'
  },
  {
    id: 'gmail',
    name: 'Gmail',
    slug: 'gmail',
    description: 'Send and manage emails via Gmail API',
    icon: '📧',
    server_type: 'gmail',
    category: 'Communication'
  },
  {
    id: 'n8n',
    name: 'n8n Workflows',
    slug: 'n8n',
    description: 'Execute workflows - FREE self-hosted automation with 400+ apps',
    icon: '🔄',
    server_type: 'n8n',
    category: 'Automation'
  },
  {
    id: 'slack-n8n',
    name: 'Slack (via n8n)',
    slug: 'slack-n8n',
    description: 'Form-based Slack automation - No workflow building required!',
    icon: '💬🔄',
    server_type: 'slack-n8n',
    category: 'Communication',
    custom_setup_url: '/connectors/n8n-integrations/slack'
  },
  {
    id: 'github',
    name: 'GitHub',
    slug: 'github',
    description: 'Manage repositories, issues, and pull requests',
    icon: '🐙',
    server_type: 'github',
    category: 'Development'
  },
  {
    id: 'notion',
    name: 'Notion',
    slug: 'notion',
    description: 'Create and manage pages and databases',
    icon: '📝',
    server_type: 'notion',
    category: 'Productivity'
  },
  {
    id: 'jira',
    name: 'Jira',
    slug: 'jira',
    description: 'Track issues and manage projects',
    icon: '🎯',
    server_type: 'jira',
    category: 'Project Management'
  },
  {
    id: 'zendesk',
    name: 'Zendesk',
    slug: 'zendesk',
    description: 'Manage support tickets and customer service',
    icon: '🎫',
    server_type: 'zendesk',
    category: 'Support'
  }
];

export default function ConnectorsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'available' | 'drafts'>('available');
  
  // Fetch MCP servers (our actual connections)
  const { data: mcpResponse, isLoading, refetch } = useQuery({
    queryKey: ['mcp-servers'],
    queryFn: async () => {
      try {
        const response = await fetchClient('/mcp/servers', {
          method: 'GET',
          authRequired: true
        });
        const data = await response.json();
        console.log('MCP servers response:', data);
        return data;
      } catch (error) {
        console.error('Failed to fetch MCP servers:', error);
        return { servers: [] };
      }
    }
  });

  // Extract servers array from response (handle different response formats)
  const mcpServers = Array.isArray(mcpResponse) 
    ? mcpResponse 
    : (mcpResponse?.servers || mcpResponse?.data || []);

  // Map MCP servers to enabled connectors
  const enabledServerTypes = new Set(
    mcpServers.filter((s: any) => s.status === 'active').map((s: any) => s.server_type)
  );

  const handleToggle = async (connector: any, newState: boolean) => {
    if (newState) {
      // Check if connector has custom setup URL
      if (connector.custom_setup_url) {
        router.push(connector.custom_setup_url);
      } else {
        // Redirect to standard MCP setup page
        router.push(`/connectors/mcp?setup=${connector.server_type}`);
      }
    } else {
      // Handle disabling
      const serverToDelete = mcpServers.find(
        (s: any) => s.server_type === connector.server_type && s.status === 'active'
      );
      
      if (serverToDelete) {
        try {
          await fetchClient(`/mcp/servers/${serverToDelete.server_id}`, {
            method: 'DELETE',
            authRequired: true
          });
          refetch();
        } catch (error) {
          console.error('Failed to delete server:', error);
        }
      }
    }
  };

  // Get synced connectors (active MCP servers)
  const syncedConnectors = mcpServers
    .filter((s: any) => s.status === 'active')
    .map((server: any) => {
      const definition = AVAILABLE_CONNECTORS.find(c => c.server_type === server.server_type);
      return {
        id: server.server_id,
        name: server.name || definition?.name || 'Unknown',
        description: definition?.description || server.description || '',
        icon: definition?.icon || '🔌',
        server_type: server.server_type
      };
    });

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900">Connectors</h1>
      </div>

      {/* Synced Connectors Section */}
      {syncedConnectors.length > 0 && (
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Active connectors</h2>
          
          {/* Info Banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-900">
                <span>These connectors are active and ready to use. </span>
                <Link href="/connectors/mcp" className="underline hover:no-underline font-medium">
                  Manage servers
                </Link>
              </div>
            </div>
          </div>

          {/* Synced Connector Cards */}
          <div className="space-y-3">
            {syncedConnectors.map((instance: any) => (
              <div
                key={instance.id}
                className="bg-white border border-gray-200 rounded-lg p-5 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* Icon */}
                    <div className="w-12 h-12 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-2xl">
                      {instance.icon}
                    </div>
                    
                    {/* Info */}
                    <div>
                      <h3 className="font-semibold text-base text-gray-900">
                        {instance.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-0.5">
                        {instance.description}
                      </p>
                    </div>
                  </div>

                  {/* Action Button */}
                  <Button 
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                    asChild
                  >
                    <Link href="/connectors/mcp">
                      <Zap className="w-4 h-4 mr-2" />
                      Manage
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Connectors Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Connectors</h2>
            <p className="text-sm text-gray-600 mt-1">
              Manage which apps you can connect to.{' '}
              <Link href="/connectors/mcp" className="underline hover:no-underline">
                View all servers
              </Link>
            </p>
          </div>
          
          {/* Create Button */}
          <Button
            variant="outline"
            size="sm"
            className="border-gray-300 hover:bg-gray-50"
            asChild
          >
            <Link href="/connectors/mcp">
              <Plus className="w-4 h-4 mr-2" />
              Add Server
            </Link>
          </Button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-0">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('available')}
              className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'available'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Available
            </button>
            <button
              onClick={() => setActiveTab('drafts')}
              className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'drafts'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Drafts
            </button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="py-16 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">Loading connectors...</p>
          </div>
        )}

        {/* Connector List - Available Tab */}
        {!isLoading && activeTab === 'available' && (
          <div className="divide-y divide-gray-200">
            {AVAILABLE_CONNECTORS.map((connector) => {
              const isEnabled = enabledServerTypes.has(connector.server_type);

              return (
                <div
                  key={connector.id}
                  className="flex items-center justify-between py-4 px-4 -mx-4 hover:bg-gray-50 rounded-lg transition-colors group"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    {/* Icon */}
                    <div className="w-12 h-12 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-2xl flex-shrink-0">
                      {connector.icon}
                    </div>
                    
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base text-gray-900">
                        {connector.name}
                      </h3>
                      <p className="text-sm text-gray-600 truncate mt-0.5">
                        {connector.description}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3">
                    {/* More Options Button */}
                    <button
                      className="opacity-0 group-hover:opacity-100 p-2 hover:bg-gray-100 rounded-lg transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log('More options for', connector.name);
                      }}
                    >
                      <MoreHorizontal className="w-5 h-5 text-gray-600" />
                    </button>

                    {/* Toggle Switch */}
                    <Toggle
                      checked={isEnabled}
                      onChange={(checked) => handleToggle(connector, checked)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Drafts Tab */}
        {!isLoading && activeTab === 'drafts' && (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-gray-600 mb-2">No draft connectors</p>
            <p className="text-sm text-gray-500">
              Draft connectors will appear here when you create custom integrations
            </p>
          </div>
        )}
      </div>

      {/* Bottom Section - Advanced Options */}
      <div className="mt-12 pt-8 border-t border-gray-200">
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Advanced Integration Options</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/connectors/workflows"
              className="block p-4 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all"
            >
              <div className="text-2xl mb-2">🔄</div>
              <p className="font-medium text-sm text-gray-900 mb-1">Node-RED</p>
              <p className="text-xs text-gray-600">Visual workflow automation</p>
            </Link>
            
            <Link
              href="/connectors/n8n"
              className="block p-4 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all"
            >
              <div className="text-2xl mb-2">⚡</div>
              <p className="font-medium text-sm text-gray-900 mb-1">n8n Studio</p>
              <p className="text-xs text-gray-600">Workflow automation platform</p>
            </Link>
            
            <Link
              href="/connectors/mcp"
              className="block p-4 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all"
            >
              <div className="text-2xl mb-2">🔌</div>
              <p className="font-medium text-sm text-gray-900 mb-1">MCP Protocol</p>
              <p className="text-xs text-gray-600">AI-powered integrations</p>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Links to Comparison */}
      <div className="mt-6 text-center">
        <Link
          href="/connectors/compare"
          className="text-sm text-blue-600 hover:text-blue-700 hover:underline"
        >
          Compare 5 connector development methods →
        </Link>
      </div>
    </div>
  );
}

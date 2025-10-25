/**
 * Connectors Page - Linear-style Integrations UI
 * Modern, clean interface inspired by Linear's integrations page
 */

'use client';

import React, { useState } from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { Search, ArrowLeft, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';

const CONNECTORS = [
  {
    id: 's3',
    name: 'AWS S3',
    description: 'Cloud storage for file uploads, downloads, and management',
    icon: '☁️',
    category: 'Storage',
    color: 'blue',
    featured: true
  },
  {
    id: 'filesystem',
    name: 'Local File System',
    description: 'Read, write, and manage files on your local file system (NO CREDENTIALS REQUIRED!)',
    icon: '📁',
    category: 'Storage',
    color: 'green',
    featured: true
  },
  {
    id: 'lambda',
    name: 'AWS Lambda',
    description: 'Serverless compute service for running code without managing servers',
    icon: '⚡',
    category: 'Compute',
    color: 'orange',
    featured: false
  },
  {
    id: 'dynamodb',
    name: 'AWS DynamoDB',
    description: 'NoSQL database service for applications that need consistent, single-digit millisecond latency',
    icon: '🗄️',
    category: 'Database',
    color: 'purple',
    featured: false
  },
  {
    id: 'sqs',
    name: 'AWS SQS',
    description: 'Simple Queue Service for decoupling and scaling microservices',
    icon: '📬',
    category: 'Messaging',
    color: 'green',
    featured: false
  },
  {
    id: 'outlook',
    name: 'Microsoft Outlook',
    description: 'Send and manage emails via Microsoft Graph API',
    icon: '📧',
    category: 'Communication',
    color: 'purple',
    featured: false
  },
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Email management and automation',
    icon: '📮',
    category: 'Communication',
    color: 'red',
    featured: false
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Team communication and workflow automation',
    icon: '💬',
    category: 'Communication',
    color: 'green',
    featured: false
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Code repository management and automation',
    icon: '🐙',
    category: 'Development',
    color: 'gray',
    featured: false
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Documentation and knowledge management',
    icon: '📝',
    category: 'Productivity',
    color: 'gray',
    featured: false
  }
];

const CATEGORIES = [
  { id: 'all', name: 'All', icon: '🔗' },
  { id: 'storage', name: 'Storage', icon: '☁️' },
  { id: 'compute', name: 'Compute', icon: '⚡' },
  { id: 'database', name: 'Database', icon: '🗄️' },
  { id: 'messaging', name: 'Messaging', icon: '📬' },
  { id: 'communication', name: 'Communication', icon: '💬' },
  { id: 'development', name: 'Development', icon: '💻' },
  { id: 'productivity', name: 'Productivity', icon: '📝' }
];

export default function ConnectorsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedConnector, setSelectedConnector] = useState<string | null>(null);

  // Fetch MCP servers (connected services)
  const { data: serversResponse, isLoading: loadingServers } = useQuery({
    queryKey: ['mcp-servers'],
    queryFn: async () => {
      const response = await fetchClient('/mcp/servers', {
        method: 'GET',
        authRequired: true
      });
      return await response.json();
    }
  });

  const servers = Array.isArray(serversResponse?.servers) 
    ? serversResponse.servers 
    : [];

  const filteredConnectors = CONNECTORS.filter(connector => {
    const matchesSearch = connector.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         connector.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || 
                           connector.category.toLowerCase() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const featuredConnectors = CONNECTORS.filter(c => c.featured);
  const otherConnectors = filteredConnectors.filter(c => !c.featured);

  const handleConnectClick = (connectorId: string) => {
    setSelectedConnector(connectorId);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedConnector(null);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Integrations</h1>
          <p className="text-lg text-gray-300 mb-6">
            Enhance your SynteraIQ experience with a wide variety of add-ons and integrations.
          </p>
          
          {/* Search Bar */}
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search integrations"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-600 rounded-md leading-5 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Featured Integrations */}
        {featuredConnectors.length > 0 && (
          <div className="mb-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {featuredConnectors.map((connector) => (
                <div
                  key={connector.id}
                  className={`relative rounded-xl p-8 border ${
                    connector.id === 's3' 
                      ? 'bg-gradient-to-br from-blue-500 to-purple-600 border-blue-400'
                      : 'bg-gradient-to-br from-purple-500 to-pink-600 border-purple-400'
                  }`}
                >
                  <div className="absolute top-4 left-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white bg-opacity-20 text-white">
                      ESSENTIALS
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-3xl">{connector.icon}</div>
                      <div>
                        <h2 className="text-2xl font-bold text-white">{connector.name}</h2>
                        <p className="text-white text-opacity-90">{connector.description}</p>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleConnectClick(connector.id)}
                      className="bg-white text-gray-800 hover:bg-gray-100 px-6 py-2 rounded-lg font-medium"
                    >
                      Connect
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category Filters */}
        <div className="mb-8">
          <div className="flex space-x-6 overflow-x-auto pb-2">
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex-shrink-0 flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Popular Integrations */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Popular</h2>
            <div className="flex space-x-2">
              <button className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex space-x-4 overflow-x-auto pb-2">
            {CONNECTORS.slice(0, 5).map((connector) => (
              <button
                key={connector.id}
                onClick={() => handleConnectClick(connector.id)}
                className="flex-shrink-0 flex flex-col items-center space-y-2 p-4 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
              >
                <div className="text-2xl">{connector.icon}</div>
                <span className="text-sm font-medium text-white">{connector.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ESSENTIALS Grid */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-white mb-6">ESSENTIALS</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {otherConnectors.map((connector) => (
              <Card
                key={connector.id}
                className="p-6 bg-gray-800 border-gray-700 hover:bg-gray-750 transition-colors cursor-pointer"
                onClick={() => handleConnectClick(connector.id)}
              >
                <div className="flex items-start space-x-4">
                  <div className="text-2xl">{connector.icon}</div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-2">{connector.name}</h3>
                    <p className="text-gray-300 text-sm">{connector.description}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Connected Services */}
        {servers.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">Connected Services</h2>
              <Link href="/connectors/mcp">
                <Button variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                  Manage & Execute Tools →
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {servers.map((server: any, index: number) => (
                <Card key={server.id || server.server_id || `server-${index}`} className="p-4 bg-gray-800 border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">☁️</div>
                      <div>
                        <h3 className="font-semibold text-white">{server.name}</h3>
                        <p className="text-sm text-gray-400">{server.server_type}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                      <span className="text-xs text-green-400">Active</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Connection Modal */}
        {showModal && selectedConnector && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="text-3xl">
                    {CONNECTORS.find(c => c.id === selectedConnector)?.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    Connect {CONNECTORS.find(c => c.id === selectedConnector)?.name}
                  </h3>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              <p className="text-gray-300 mb-6">
                {CONNECTORS.find(c => c.id === selectedConnector)?.description}
              </p>
              <div className="flex space-x-3">
                <Button
                  onClick={() => {
                    window.location.href = `/connectors/mcp?setup=${selectedConnector}`;
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  Configure
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCloseModal}
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
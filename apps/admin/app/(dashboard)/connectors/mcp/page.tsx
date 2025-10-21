/**
 * MCP (Model Context Protocol) Servers Management
 * Register, manage, and execute tools on MCP servers
 */

'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { Button, Card, Input, Label, Textarea } from '@synteraiq/design-system';
import { 
  ArrowLeft, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Plus,
  Play,
  Trash2,
  Server,
  Zap
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { fetchClient } from '@/src/utils/api-client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Server type configurations
const SERVER_CONFIGS: Record<string, any> = {
  s3: {
    name: 'AWS S3',
    icon: '☁️',
    description: 'Cloud storage for file uploads, downloads, and management',
    config_schema: {
      access_key_id: { type: 'string', required: true, label: 'Access Key ID', secret: true },
      secret_access_key: { type: 'string', required: true, label: 'Secret Access Key', secret: true },
      region: { type: 'string', required: true, label: 'Region', default: 'us-east-1' },
      bucket: { type: 'string', required: true, label: 'Default Bucket' },
      endpoint_url: { type: 'string', required: false, label: 'Custom Endpoint (optional)' }
    }
  },
  'slack-webhook': {
    name: 'Slack (Webhook)',
    icon: '🎣',
    description: 'Simple Slack notifications via Incoming Webhooks - No OAuth required',
    config_schema: {
      webhook_url: { type: 'string', required: true, label: 'Webhook URL', secret: true, placeholder: 'https://hooks.slack.com/services/...' },
      default_username: { type: 'string', required: false, label: 'Bot Username (optional)', default: 'SynteraIQ Bot' },
      default_icon_emoji: { type: 'string', required: false, label: 'Icon Emoji (optional)', default: ':robot_face:', placeholder: ':robot_face:' }
    }
  },
  slack: {
    name: 'Slack (Bot Token)',
    icon: '💬',
    description: 'Full Slack integration with Bot User OAuth Token',
    config_schema: {
      bot_token: { type: 'string', required: true, label: 'Bot Token (xoxb-...)', secret: true, placeholder: 'xoxb-...' },
      default_channel: { type: 'string', required: false, label: 'Default Channel (optional)', placeholder: '#general' }
    }
  },
  gmail: {
    name: 'Gmail',
    icon: '📧',
    description: 'Send and manage emails via Gmail API',
    config_schema: {
      access_token: { type: 'string', required: true, label: 'OAuth Access Token', secret: true, placeholder: 'ya29.a0...' },
      user_email: { type: 'string', required: true, label: 'Your Gmail Address', placeholder: 'you@gmail.com' }
    }
  },
  n8n: {
    name: 'n8n Workflows',
    icon: '🔄',
    description: 'Execute n8n workflows and automation - 400+ app integrations',
    config_schema: {
      api_url: { type: 'string', required: true, label: 'n8n Instance URL', default: 'http://localhost:5678', placeholder: 'http://localhost:5678' },
      api_key: { type: 'string', required: true, label: 'API Key', secret: true, placeholder: 'Get from n8n Settings → API' }
    }
  },
  github: {
    name: 'GitHub',
    icon: '🐙',
    description: 'Manage repositories, issues, and pull requests',
    config_schema: {
      token: { type: 'string', required: true, label: 'Personal Access Token', secret: true },
      owner: { type: 'string', required: false, label: 'Default Owner (optional)' },
      repo: { type: 'string', required: false, label: 'Default Repository (optional)' }
    }
  }
};

function MCPPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const setupType = searchParams.get('setup');
  
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [selectedServerType, setSelectedServerType] = useState(setupType || 's3');
  const [serverName, setServerName] = useState('');
  const [serverConfig, setServerConfig] = useState<Record<string, string>>({});
  const [selectedServer, setSelectedServer] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState<string>('');
  const [toolArgs, setToolArgs] = useState<string>('{}');
  const [executionResult, setExecutionResult] = useState<any>(null);

  // Fetch servers
  const { data: serversResponse, isLoading: loadingServers, refetch: refetchServers } = useQuery({
    queryKey: ['mcp-servers'],
    queryFn: async () => {
      const response = await fetchClient('/mcp/servers', {
        method: 'GET',
        authRequired: true
      });
      return await response.json();
    }
  });

  const servers = Array.isArray(serversResponse) 
    ? serversResponse 
    : (serversResponse?.servers || serversResponse?.data || []);

  // Fetch tools for selected server
  const { data: toolsResponse, isLoading: loadingTools } = useQuery({
    queryKey: ['mcp-tools', selectedServer],
    queryFn: async () => {
      if (!selectedServer) return [];
      const response = await fetchClient(`/mcp/servers/${selectedServer}/tools`, {
        method: 'GET',
        authRequired: true
      });
      return await response.json();
    },
    enabled: !!selectedServer
  });

  const tools = Array.isArray(toolsResponse) 
    ? toolsResponse 
    : (toolsResponse?.tools || toolsResponse?.data || []);

  // Register server mutation
  const registerMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetchClient('/mcp/servers', {
        method: 'POST',
        authRequired: true,
        body: JSON.stringify(data)
      });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mcp-servers'] });
      setShowRegisterForm(false);
      setServerName('');
      setServerConfig({});
    }
  });

  // Delete server mutation
  const deleteMutation = useMutation({
    mutationFn: async (serverId: string) => {
      await fetchClient(`/mcp/servers/${serverId}`, {
        method: 'DELETE',
        authRequired: true
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mcp-servers'] });
      if (selectedServer) {
        setSelectedServer(null);
      }
    }
  });

  // Execute tool mutation
  const executeMutation = useMutation({
    mutationFn: async ({ serverId, toolName, args }: any) => {
      const response = await fetchClient(`/mcp/servers/${serverId}/tools/${toolName}/execute`, {
        method: 'POST',
        authRequired: true,
        body: JSON.stringify({ arguments: args })
      });
      return await response.json();
    },
    onSuccess: (data) => {
      setExecutionResult(data);
    }
  });

  // Auto-generate n8n connectors mutation
  const autoGenerateMutation = useMutation({
    mutationFn: async () => {
      const response = await fetchClient('/n8n-integrations/auto-generate-connectors', {
        method: 'POST',
        authRequired: true
      });
      return await response.json();
    }
  });

  useEffect(() => {
    if (setupType) {
      setShowRegisterForm(true);
      setSelectedServerType(setupType);
      const config = SERVER_CONFIGS[setupType];
      if (config) {
        setServerName(`My ${config.name}`);
      }
    }
  }, [setupType]);

  const handleRegister = () => {
    registerMutation.mutate({
      server_type: selectedServerType,
      name: serverName,
      config: serverConfig
    });
  };

  const handleExecute = () => {
    if (!selectedServer || !selectedTool) return;
    
    try {
      const args = JSON.parse(toolArgs);
      executeMutation.mutate({
        serverId: selectedServer,
        toolName: selectedTool,
        args
      });
    } catch (error) {
      setExecutionResult({ error: 'Invalid JSON in arguments' });
    }
  };

  const selectedServerConfig = SERVER_CONFIGS[selectedServerType];

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/connectors"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Connectors
        </Link>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">MCP Servers</h1>
            <p className="text-gray-600 mt-1">
              Manage Model Context Protocol servers and execute tools
            </p>
          </div>
          
          <Button
            onClick={() => setShowRegisterForm(!showRegisterForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Register Server
          </Button>
        </div>
      </div>

      {/* Register Server Form */}
      {showRegisterForm && (
        <Card className="p-6 mb-6 border-2 border-blue-200 bg-blue-50">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Register MCP Server</h2>
          
          <div className="space-y-4">
            {/* Server Type */}
            <div>
              <Label htmlFor="server-type">Server Type *</Label>
              <select
                id="server-type"
                value={selectedServerType}
                onChange={(e) => {
                  setSelectedServerType(e.target.value);
                  setServerConfig({});
                }}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                {Object.entries(SERVER_CONFIGS).map(([key, config]) => (
                  <option key={key} value={key}>
                    {config.icon} {config.name}
                  </option>
                ))}
              </select>
              {selectedServerConfig && (
                <p className="text-xs text-gray-600 mt-1">
                  {selectedServerConfig.description}
                </p>
              )}
            </div>

            {/* Server Name */}
            <div>
              <Label htmlFor="server-name">Server Name *</Label>
              <Input
                id="server-name"
                type="text"
                value={serverName}
                onChange={(e) => setServerName(e.target.value)}
                placeholder={`My ${selectedServerConfig?.name || 'Server'}`}
                className="mt-1"
              />
            </div>

            {/* Configuration Fields */}
            {selectedServerConfig && (
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-900 mb-3">Configuration</h3>
                <div className="space-y-4">
                  {Object.entries(selectedServerConfig.config_schema).map(([key, field]: [string, any]) => (
                    <div key={key}>
                      <Label htmlFor={key}>
                        {field.label} {field.required && '*'}
                      </Label>
                      <Input
                        id={key}
                        type={field.secret ? 'password' : 'text'}
                        value={serverConfig[key] || field.default || ''}
                        onChange={(e) => setServerConfig({
                          ...serverConfig,
                          [key]: e.target.value
                        })}
                        placeholder={field.default || ''}
                        className="mt-1"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Error Display */}
            {registerMutation.isError && (
              <div className="p-4 rounded-lg border bg-red-50 border-red-200">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <span className="text-red-900">
                    Failed to register server. Please check your configuration.
                  </span>
                </div>
              </div>
            )}

            {/* Success Display */}
            {registerMutation.isSuccess && (
              <div className="p-4 rounded-lg border bg-green-50 border-green-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="text-green-900">Server registered successfully!</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setShowRegisterForm(false);
                  setServerConfig({});
                  setServerName('');
                }}
                disabled={registerMutation.isPending}
              >
                Cancel
              </Button>
              
              <Button
                onClick={handleRegister}
                disabled={!serverName || registerMutation.isPending}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {registerMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Registering...
                  </>
                ) : (
                  'Register Server'
                )}
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Servers List */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Server className="w-5 h-5" />
            Registered Servers
          </h2>
          
          {loadingServers ? (
            <div className="text-center py-8">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-600">Loading servers...</p>
            </div>
          ) : servers.length === 0 ? (
            <div className="text-center py-8">
              <Server className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 mb-2">No servers registered</p>
              <p className="text-sm text-gray-500">Click "Register Server" to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {servers.map((server: any) => {
                const config = SERVER_CONFIGS[server.server_type];
                return (
                  <div
                    key={server.server_id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedServer === server.server_id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedServer(server.server_id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="text-2xl">{config?.icon || '🔌'}</div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{server.name}</h3>
                          <p className="text-sm text-gray-600">{config?.name || server.server_type}</p>
                          <span className={`inline-block mt-1 px-2 py-0.5 text-xs rounded-full ${
                            server.status === 'active' 
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {server.status}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Are you sure you want to delete this server?')) {
                            deleteMutation.mutate(server.server_id);
                          }
                        }}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Tool Execution */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Execute Tools
          </h2>
          
          {!selectedServer ? (
            <div className="text-center py-8">
              <Zap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">Select a server to execute tools</p>
            </div>
          ) : loadingTools ? (
            <div className="text-center py-8">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-600">Loading tools...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Auto-generate connectors button for n8n servers */}
              {servers.find((s: any) => s.server_id === selectedServer)?.server_type === 'n8n' && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">🚀 Quick Setup</h3>
                  <p className="text-sm text-blue-700 mb-3">
                    Auto-generate connector workflows for Slack, Gmail, and Notion (no manual setup!)
                  </p>
                  <Button
                    onClick={() => autoGenerateMutation.mutate()}
                    disabled={autoGenerateMutation.isPending}
                    className="w-full"
                    variant="outline"
                  >
                    {autoGenerateMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Generating Connectors...
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4 mr-2" />
                        Auto-Generate Connectors
                      </>
                    )}
                  </Button>
                  {autoGenerateMutation.isSuccess && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded text-sm">
                      <p className="text-green-800 font-semibold">✅ Connectors Created!</p>
                      <p className="text-green-700 mt-1">
                        Created: {(autoGenerateMutation.data as any)?.created?.join(', ') || 'N/A'}
                      </p>
                      {(autoGenerateMutation.data as any)?.existing?.length > 0 && (
                        <p className="text-green-700">
                          Already existed: {(autoGenerateMutation.data as any)?.existing?.join(', ')}
                        </p>
                      )}
                      <p className="text-green-600 mt-2 text-xs">
                        💡 Configure credentials in n8n for each connector (one-time setup)
                      </p>
                    </div>
                  )}
                  {autoGenerateMutation.isError && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                      ❌ {(autoGenerateMutation.error as any)?.message || 'Failed to generate connectors'}
                    </div>
                  )}
                </div>
              )}

              {/* Tool Selection */}
              <div>
                <Label htmlFor="tool">Select Tool</Label>
                <select
                  id="tool"
                  value={selectedTool}
                  onChange={(e) => setSelectedTool(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">-- Select a tool --</option>
                  {tools.map((tool: any) => (
                    <option key={tool.name} value={tool.name}>
                      {tool.name}
                    </option>
                  ))}
                </select>
                {selectedTool && tools.find((t: any) => t.name === selectedTool)?.description && (
                  <p className="text-xs text-gray-600 mt-1">
                    {tools.find((t: any) => t.name === selectedTool).description}
                  </p>
                )}
              </div>

              {/* Tool Arguments */}
              <div>
                <Label htmlFor="args">Arguments (JSON)</Label>
                <Textarea
                  id="args"
                  value={toolArgs}
                  onChange={(e) => setToolArgs(e.target.value)}
                  placeholder='{"key": "value"}'
                  rows={4}
                  className="mt-1 font-mono text-sm"
                />
              </div>

              {/* Execute Button */}
              <Button
                onClick={handleExecute}
                disabled={!selectedTool || executeMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {executeMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Executing...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Execute Tool
                  </>
                )}
              </Button>

              {/* Execution Result */}
              {executionResult && (
                <div className="border-t pt-4">
                  <Label>Result</Label>
                  <div className="mt-2 p-4 bg-gray-900 text-gray-100 rounded-lg overflow-auto max-h-64">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
                      {JSON.stringify(executionResult, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function MCPPage() {
  return (
    <Suspense fallback={
      <div className="max-w-6xl mx-auto px-6 py-12 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">Loading...</p>
      </div>
    }>
      <MCPPageContent />
    </Suspense>
  );
}


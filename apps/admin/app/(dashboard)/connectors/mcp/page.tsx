/**
 * MCP Connector Management & Execution
 * 
 * Complete interface for:
 * - Viewing connected services
 * - Executing tools
 * - Seeing results
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Button, Card, Input, Label, Textarea } from '@synteraiq/design-system';
import { ArrowLeft, Play, Loader2, CheckCircle2, AlertCircle, Trash2, Plus } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { fetchClient } from '@/src/utils/api-client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Server configuration schemas
const SERVER_CONFIGS: Record<string, any> = {
  filesystem: {
    name: 'Local File System',
    icon: '📁',
    description: 'Read, write, and manage files on your local file system (NO CREDENTIALS REQUIRED!)',
    config_schema: {
      base_path: { type: 'string', required: false, label: 'Base Directory Path', default: '/tmp', placeholder: '/tmp' },
      allow_write: { type: 'boolean', required: false, label: 'Allow Write Operations', default: true }
    }
  },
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
  lambda: {
    name: 'AWS Lambda',
    icon: '⚡',
    description: 'Serverless compute service for running code without managing servers',
    config_schema: {
      access_key_id: { type: 'string', required: true, label: 'Access Key ID', secret: true },
      secret_access_key: { type: 'string', required: true, label: 'Secret Access Key', secret: true },
      region: { type: 'string', required: true, label: 'Region', default: 'us-east-1' },
      endpoint_url: { type: 'string', required: false, label: 'Custom Endpoint (optional)' }
    }
  },
  dynamodb: {
    name: 'AWS DynamoDB',
    icon: '🗄️',
    description: 'NoSQL database service for applications that need consistent, single-digit millisecond latency',
    config_schema: {
      access_key_id: { type: 'string', required: true, label: 'Access Key ID', secret: true },
      secret_access_key: { type: 'string', required: true, label: 'Secret Access Key', secret: true },
      region: { type: 'string', required: true, label: 'Region', default: 'us-east-1' },
      endpoint_url: { type: 'string', required: false, label: 'Custom Endpoint (optional)' }
    }
  },
  sqs: {
    name: 'AWS SQS',
    icon: '📬',
    description: 'Simple Queue Service for decoupling and scaling microservices',
    config_schema: {
      access_key_id: { type: 'string', required: true, label: 'Access Key ID', secret: true },
      secret_access_key: { type: 'string', required: true, label: 'Secret Access Key', secret: true },
      region: { type: 'string', required: true, label: 'Region', default: 'us-east-1' },
      endpoint_url: { type: 'string', required: false, label: 'Custom Endpoint (optional)' }
    }
  },
  gmail: {
    name: 'Gmail',
    icon: '📮',
    description: 'Email management and automation',
    config_schema: {
      access_token: { type: 'string', required: true, label: 'Access Token', secret: true },
      user_email: { type: 'string', required: true, label: 'Gmail Address', placeholder: 'user@gmail.com' }
    }
  },
  outlook: {
    name: 'Microsoft Outlook',
    icon: '📧',
    description: 'Send and manage emails via Microsoft Graph API',
    config_schema: {
      client_id: { type: 'string', required: true, label: 'Azure AD Client ID', secret: true },
      client_secret: { type: 'string', required: true, label: 'Azure AD Client Secret', secret: true },
      tenant_id: { type: 'string', required: true, label: 'Azure AD Tenant ID', secret: true },
      user_email: { type: 'string', required: true, label: 'User Email', placeholder: 'user@example.com' },
      scope: { type: 'string', required: false, label: 'OAuth Scope', default: 'https://graph.microsoft.com/.default' }
    }
  }
};

export default function MCPManagementPage() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const setupType = searchParams.get('setup');
  
  const [selectedServer, setSelectedServer] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState<string>('');
  const [toolArgs, setToolArgs] = useState<string>('{}');
  const [executionResult, setExecutionResult] = useState<any>(null);
  
  // Setup form state
  const [showSetupForm, setShowSetupForm] = useState(false);
  const [setupServerType, setSetupServerType] = useState<string>('');
  const [serverName, setServerName] = useState('');
  const [serverConfig, setServerConfig] = useState<Record<string, string>>({});

  // Fetch servers
  const { data: serversData, isLoading: loadingServers } = useQuery({
    queryKey: ['mcp-servers'],
    queryFn: async () => {
      const response = await fetchClient('/mcp/servers', {
        method: 'GET',
        authRequired: true
      });
      return await response.json();
    }
  });

  const servers = serversData?.servers || [];

  // Fetch tools for selected server
  const { data: toolsData, isLoading: loadingTools } = useQuery({
    queryKey: ['mcp-tools', selectedServer],
    queryFn: async () => {
      if (!selectedServer) return { tools: [] };
      const response = await fetchClient(`/mcp/servers/${selectedServer}/tools`, {
        method: 'GET',
        authRequired: true
      });
      return await response.json();
    },
    enabled: !!selectedServer
  });

  const tools = toolsData?.tools || [];

  // Setup form effect
  useEffect(() => {
    if (setupType && SERVER_CONFIGS[setupType]) {
      setShowSetupForm(true);
      setSetupServerType(setupType);
      setServerName(SERVER_CONFIGS[setupType].name);
      // Initialize config with default values
      const initialConfig: Record<string, string> = {};
      for (const key in SERVER_CONFIGS[setupType].config_schema) {
        if (SERVER_CONFIGS[setupType].config_schema[key].default) {
          initialConfig[key] = SERVER_CONFIGS[setupType].config_schema[key].default;
        }
      }
      setServerConfig(initialConfig);
    }
  }, [setupType]);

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
      setShowSetupForm(false);
      setServerName('');
      setServerConfig({});
      setExecutionResult(null);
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
    onSuccess: (result) => {
      setExecutionResult(result);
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
      setSelectedServer(null);
    }
  });

  const handleExecute = () => {
    if (!selectedServer || !selectedTool) return;

    try {
      const parsedArgs = JSON.parse(toolArgs);
      executeMutation.mutate({
        serverId: selectedServer,
        toolName: selectedTool,
        args: parsedArgs
      });
    } catch (e) {
      setExecutionResult({
        success: false,
        error: 'Invalid JSON in arguments'
      });
    }
  };

  const handleConfigChange = (key: string, value: string) => {
    setServerConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleSetupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate({
      server_type: setupServerType,
      name: serverName,
      description: SERVER_CONFIGS[setupServerType]?.description,
      config: serverConfig
    });
  };

  // Get example args for selected tool
  const getToolExample = (toolName: string) => {
    const examples: Record<string, any> = {
      upload_file: { key: "test.txt", content: "SGVsbG8gV29ybGQh" },
      download_file: { key: "test.txt" },
      list_objects: { max_keys: 10 },
      delete_file: { key: "test.txt" },
      get_presigned_url: { key: "test.txt", expiration: 3600 },
      send_email: { to: "user@example.com", subject: "Test", body: "Hello!" },
      list_emails: { max_results: 10 },
      read_email: { message_id: "AAMk..." },
      search_emails: { query: "test" }
    };
    return examples[toolName] || {};
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <Link href="/connectors" className="text-sm text-blue-600 hover:text-blue-800">
          ← Back to Connectors
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">MCP Connector Management</h1>
        <p className="text-gray-600">
          Execute tools on your connected services
        </p>
      </div>

      {/* Setup Form */}
      {showSetupForm && (
        <Card className="mb-8 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5" /> Setup {SERVER_CONFIGS[setupServerType]?.name || 'Server'}
          </h2>
          <form onSubmit={handleSetupSubmit} className="space-y-4">
            <div>
              <Label htmlFor="serverName">Server Name</Label>
              <Input
                id="serverName"
                value={serverName}
                onChange={(e) => setServerName(e.target.value)}
                placeholder={`My ${SERVER_CONFIGS[setupServerType]?.name || 'Server'}`}
                required
              />
            </div>

            {setupServerType && SERVER_CONFIGS[setupServerType] && Object.entries(SERVER_CONFIGS[setupServerType].config_schema).map(([key, schema]: [string, any]) => (
              <div key={key}>
                <Label htmlFor={key}>
                  {schema.label} {schema.required && '*'}
                </Label>
                <Input
                  id={key}
                  type={schema.secret ? 'password' : 'text'}
                  value={serverConfig[key] || ''}
                  onChange={(e) => handleConfigChange(key, e.target.value)}
                  placeholder={schema.placeholder || `Enter ${schema.label}`}
                  required={schema.required}
                />
                {schema.description && (
                  <p className="text-sm text-gray-500 mt-1">{schema.description}</p>
                )}
              </div>
            ))}

            <Button type="submit" disabled={registerMutation.isPending} className="w-full">
              {registerMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Registering...
                </>
              ) : (
                'Register Server'
              )}
            </Button>
            {registerMutation.isSuccess && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded text-sm text-green-800">
                ✅ Server registered successfully!
              </div>
            )}
            {registerMutation.isError && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                ❌ {registerMutation.error?.message || 'Failed to register server'}
              </div>
            )}
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Server Selection */}
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-bold mb-4">Your Connectors</h2>
            
            {loadingServers ? (
              <div className="text-center py-8">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-400" />
                <p className="text-sm text-gray-600 mt-2">Loading...</p>
              </div>
            ) : servers.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">No connectors registered</p>
                <Link href="/connectors">
                  <Button size="sm">Add Connector</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {servers.map((server: any) => (
                  <div
                    key={server.server_id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedServer === server.server_id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => {
                      setSelectedServer(server.server_id);
                      setSelectedTool('');
                      setToolArgs('{}');
                      setExecutionResult(null);
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{server.name}</h3>
                        <p className="text-sm text-gray-600">{server.server_type}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Delete this connector?')) {
                            deleteMutation.mutate(server.server_id);
                          }
                        }}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Right: Tool Execution */}
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-bold mb-4">Execute Tools</h2>
            
            {!selectedServer ? (
              <div className="text-center py-8">
                <p className="text-gray-600">Select a connector to execute tools</p>
              </div>
            ) : loadingTools ? (
              <div className="text-center py-8">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-400" />
              </div>
            ) : (
              <div className="space-y-4">
                {/* Tool Selection */}
                <div>
                  <Label htmlFor="tool">Select Tool</Label>
                  <select
                    id="tool"
                    value={selectedTool}
                    onChange={(e) => {
                      setSelectedTool(e.target.value);
                      setToolArgs(JSON.stringify(getToolExample(e.target.value), null, 2));
                      setExecutionResult(null);
                    }}
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">-- Select a tool --</option>
                    {tools.map((tool: any) => (
                      <option key={tool.name} value={tool.name}>
                        {tool.name} - {tool.description}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedTool && (
                  <>
                    {/* Arguments */}
                    <div>
                      <Label htmlFor="args">Arguments (JSON)</Label>
                      <Textarea
                        id="args"
                        value={toolArgs}
                        onChange={(e) => setToolArgs(e.target.value)}
                        rows={8}
                        className="font-mono text-sm"
                        placeholder='{"key": "value"}'
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Edit the JSON arguments for this tool
                      </p>
                    </div>

                    {/* Execute Button */}
                    <Button
                      onClick={handleExecute}
                      disabled={executeMutation.isPending}
                      className="w-full"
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

                    {/* Results */}
                    {executionResult && (
                      <div className="mt-4">
                        <Label>Result</Label>
                        <div className={`p-4 rounded-lg border ${
                          executionResult.success 
                            ? 'bg-green-50 border-green-200' 
                            : 'bg-red-50 border-red-200'
                        }`}>
                          {executionResult.success ? (
                            <div className="flex items-start gap-2">
                              <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="text-sm font-semibold text-green-800 mb-2">
                                  ✅ Success
                                </p>
                                <pre className="text-xs bg-white p-3 rounded border border-green-200 overflow-x-auto">
                                  {JSON.stringify(executionResult, null, 2)}
                                </pre>
                                {executionResult.execution_mode === 'YAML-DRIVEN' && (
                                  <p className="text-xs text-green-600 mt-2">
                                    🎯 Executed via YAML-DRIVEN mode
                                  </p>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start gap-2">
                              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                              <div>
                                <p className="text-sm font-semibold text-red-800 mb-2">
                                  ❌ Error
                                </p>
                                <p className="text-sm text-red-700">
                                  {executionResult.error || 'Unknown error'}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Help Section */}
      <Card className="mt-6">
        <div className="p-6">
          <h3 className="font-bold mb-3">💡 Quick Help</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-semibold mb-1">S3 Examples:</p>
              <ul className="text-gray-600 space-y-1">
                <li>• <code className="bg-gray-100 px-1 rounded">upload_file</code>: Upload files</li>
                <li>• <code className="bg-gray-100 px-1 rounded">list_objects</code>: List bucket contents</li>
                <li>• <code className="bg-gray-100 px-1 rounded">download_file</code>: Download files</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold mb-1">Outlook Examples:</p>
              <ul className="text-gray-600 space-y-1">
                <li>• <code className="bg-gray-100 px-1 rounded">send_email</code>: Send emails</li>
                <li>• <code className="bg-gray-100 px-1 rounded">list_emails</code>: List inbox</li>
                <li>• <code className="bg-gray-100 px-1 rounded">search_emails</code>: Search messages</li>
              </ul>
            </div>
          </div>
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-xs text-blue-800">
              <strong>Note:</strong> For S3 file content, use base64 encoding. 
              Example: <code className="bg-white px-1 rounded">btoa("Hello World")</code> in browser console.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}


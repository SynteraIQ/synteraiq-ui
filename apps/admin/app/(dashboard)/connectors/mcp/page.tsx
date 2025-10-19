"use client";

import React, { useState, useEffect } from "react";
import { 
  Button, 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  Badge,
  Input,
  Label,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@synteraiq/design-system';
import { 
  ArrowLeft, 
  Server, 
  Play, 
  Plus, 
  Trash2, 
  Loader2,
  CheckCircle,
  XCircle,
  Database,
  MessageSquare,
  Settings,
  Activity
} from "lucide-react";
import Link from "next/link";
import { apiClient } from "@/src/utils/api-client";

// Types
interface MCPServer {
  server_id: string;
  name: string;
  description: string;
  server_type: string;
  status: string;
  created_at: string;
  last_used_at?: string;
}

interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    properties: Record<string, any>;
    required: string[];
  };
}

interface MCPResource {
  uri: string;
  name: string;
  description: string;
  mimeType?: string;
  metadata: Record<string, any>;
}

export default function MCPPage() {
  const [activeTab, setActiveTab] = useState("servers");
  const [servers, setServers] = useState<MCPServer[]>([]);
  const [selectedServer, setSelectedServer] = useState<string | null>(null);
  const [tools, setTools] = useState<MCPTool[]>([]);
  const [resources, setResources] = useState<MCPResource[]>([]);
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [result, setResult] = useState<any>(null);

  // Server setup form
  const [serverType, setServerType] = useState<"s3" | "slack">("s3");
  const [s3Config, setS3Config] = useState({
    bucket: "",
    access_key_id: "",
    secret_access_key: "",
    region: "us-east-1",
    endpoint_url: ""
  });
  const [slackConfig, setSlackConfig] = useState({
    webhook_url: "",
    bot_token: ""
  });

  // Tool execution form
  const [selectedTool, setSelectedTool] = useState<string>("");
  const [toolParams, setToolParams] = useState<Record<string, any>>({});

  // Load servers on mount
  useEffect(() => {
    loadServers();
  }, []);

  // Load tools and resources when a server is selected
  useEffect(() => {
    if (selectedServer) {
      loadTools(selectedServer);
      loadResources(selectedServer);
    }
  }, [selectedServer]);

  const loadServers = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/mcp/servers", { authRequired: true });
      setServers(response.data.servers || []);
    } catch (error) {
      console.error("Failed to load servers:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadTools = async (serverId: string) => {
    try {
      const response = await apiClient.get(`/mcp/servers/${serverId}/tools`, { authRequired: true });
      setTools(response.data.tools || []);
    } catch (error) {
      console.error("Failed to load tools:", error);
    }
  };

  const loadResources = async (serverId: string) => {
    try {
      const response = await apiClient.get(`/mcp/servers/${serverId}/resources`, { authRequired: true });
      setResources(response.data.resources || []);
    } catch (error) {
      console.error("Failed to load resources:", error);
    }
  };

  const registerServer = async () => {
    try {
      setLoading(true);
      const config = serverType === "s3" ? s3Config : slackConfig;
      
      const response = await apiClient.post("/mcp/servers", {
        server_type: serverType,
        config: config
      }, { authRequired: true });
      
      await loadServers();
      
      // Reset form
      if (serverType === "s3") {
        setS3Config({
          bucket: "",
          access_key_id: "",
          secret_access_key: "",
          region: "us-east-1",
          endpoint_url: ""
        });
      } else {
        setSlackConfig({
          webhook_url: "",
          bot_token: ""
        });
      }
    } catch (error) {
      console.error("Failed to register server:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteServer = async (serverId: string) => {
    try {
      setLoading(true);
      await apiClient.delete(`/mcp/servers/${serverId}`, { authRequired: true });
      await loadServers();
      if (selectedServer === serverId) {
        setSelectedServer(null);
      }
    } catch (error) {
      console.error("Failed to delete server:", error);
    } finally {
      setLoading(false);
    }
  };

  const executeTool = async () => {
    if (!selectedServer || !selectedTool) return;

    try {
      setExecuting(true);
      setResult(null);
      
      const response = await apiClient.post(`/mcp/servers/${selectedServer}/tools/call`, {
        tool_name: selectedTool,
        parameters: toolParams
      }, { authRequired: true });
      
      setResult(response.data);
    } catch (error) {
      console.error("Failed to execute tool:", error);
      setResult({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    } finally {
      setExecuting(false);
    }
  };

  const renderToolParameterInput = (paramName: string, paramSchema: any) => {
    const value = toolParams[paramName] || paramSchema.default || "";

    if (paramSchema.enum) {
      return (
        <Select
          value={value}
          onValueChange={(val) => setToolParams({ ...toolParams, [paramName]: val })}
        >
          <SelectTrigger>
            <SelectValue placeholder={`Select ${paramName}`} />
          </SelectTrigger>
          <SelectContent>
            {paramSchema.enum.map((option: string) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    if (paramSchema.type === "string" && paramSchema.description?.toLowerCase().includes("json")) {
      return (
        <Textarea
          value={value}
          onChange={(e) => setToolParams({ ...toolParams, [paramName]: e.target.value })}
          placeholder={paramSchema.description}
          className="font-mono text-sm"
        />
      );
    }

    if (paramSchema.type === "number") {
      return (
        <Input
          type="number"
          value={value}
          onChange={(e) => setToolParams({ ...toolParams, [paramName]: parseInt(e.target.value) })}
          placeholder={paramSchema.description}
        />
      );
    }

    return (
      <Input
        type="text"
        value={value}
        onChange={(e) => setToolParams({ ...toolParams, [paramName]: e.target.value })}
        placeholder={paramSchema.description}
      />
    );
  };

  const selectedToolSchema = tools.find(t => t.name === selectedTool);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <Link href="/connectors">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Connectors
          </Button>
        </Link>
        
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Model Context Protocol (MCP)
            </h1>
            <p className="text-gray-600 max-w-3xl">
              Connect AI systems to external data sources and tools using the standardized MCP protocol.
              Set up servers for S3 and Slack to enable powerful integrations.
            </p>
          </div>
          <Badge variant="outline" className="text-purple-600 border-purple-600">
            Protocol-Based
          </Badge>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex gap-2 border-b">
          <Button
            variant={activeTab === "servers" ? "default" : "ghost"}
            onClick={() => setActiveTab("servers")}
            className="rounded-b-none"
          >
            <Server className="h-4 w-4 mr-2" />
            Servers
          </Button>
          <Button
            variant={activeTab === "tools" ? "default" : "ghost"}
            onClick={() => setActiveTab("tools")}
            disabled={!selectedServer}
            className="rounded-b-none"
          >
            <Settings className="h-4 w-4 mr-2" />
            Tools
          </Button>
          <Button
            variant={activeTab === "resources" ? "default" : "ghost"}
            onClick={() => setActiveTab("resources")}
            disabled={!selectedServer}
            className="rounded-b-none"
          >
            <Activity className="h-4 w-4 mr-2" />
            Resources
          </Button>
        </div>

        {/* Servers Tab */}
        {activeTab === "servers" && (<div className="space-y-6">
          {/* Register New Server */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Register New MCP Server
              </CardTitle>
              <CardDescription>
                Configure and register an MCP server for S3 or Slack
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Server Type</Label>
                <Select
                  value={serverType}
                  onValueChange={(val: "s3" | "slack") => setServerType(val)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="s3">
                      <div className="flex items-center gap-2">
                        <Database className="h-4 w-4" />
                        AWS S3
                      </div>
                    </SelectItem>
                    <SelectItem value="slack">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Slack
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {serverType === "s3" ? (
                <div className="space-y-4">
                  <div>
                    <Label>Bucket Name *</Label>
                    <Input
                      value={s3Config.bucket}
                      onChange={(e) => setS3Config({ ...s3Config, bucket: e.target.value })}
                      placeholder="my-bucket"
                    />
                  </div>
                  <div>
                    <Label>Access Key ID *</Label>
                    <Input
                      value={s3Config.access_key_id}
                      onChange={(e) => setS3Config({ ...s3Config, access_key_id: e.target.value })}
                      placeholder="AKIAIOSFODNN7EXAMPLE"
                    />
                  </div>
                  <div>
                    <Label>Secret Access Key *</Label>
                    <Input
                      type="password"
                      value={s3Config.secret_access_key}
                      onChange={(e) => setS3Config({ ...s3Config, secret_access_key: e.target.value })}
                      placeholder="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
                    />
                  </div>
                  <div>
                    <Label>Region</Label>
                    <Input
                      value={s3Config.region}
                      onChange={(e) => setS3Config({ ...s3Config, region: e.target.value })}
                      placeholder="us-east-1"
                    />
                  </div>
                  <div>
                    <Label>Endpoint URL (Optional - for MinIO)</Label>
                    <Input
                      value={s3Config.endpoint_url}
                      onChange={(e) => setS3Config({ ...s3Config, endpoint_url: e.target.value })}
                      placeholder="http://localhost:9000"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label>Webhook URL *</Label>
                    <Input
                      value={slackConfig.webhook_url}
                      onChange={(e) => setSlackConfig({ ...slackConfig, webhook_url: e.target.value })}
                      placeholder="https://hooks.slack.com/services/..."
                    />
                  </div>
                  <div>
                    <Label>Bot Token (Optional)</Label>
                    <Input
                      value={slackConfig.bot_token}
                      onChange={(e) => setSlackConfig({ ...slackConfig, bot_token: e.target.value })}
                      placeholder="xoxb-..."
                    />
                  </div>
                </div>
              )}

              <Button onClick={registerServer} disabled={loading} className="w-full">
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                Register Server
              </Button>
            </CardContent>
          </Card>

          {/* Active Servers */}
          <Card>
            <CardHeader>
              <CardTitle>Active MCP Servers</CardTitle>
              <CardDescription>
                Manage your registered MCP servers
              </CardDescription>
            </CardHeader>
            <CardContent>
              {servers.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Server className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No MCP servers registered yet</p>
                  <p className="text-sm mt-1">Register a server above to get started</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {servers.map((server) => (
                    <div
                      key={server.server_id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedServer === server.server_id
                          ? "border-purple-500 bg-purple-50"
                          : "border-gray-200 hover:border-purple-300"
                      }`}
                      onClick={() => setSelectedServer(server.server_id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {server.server_type === "s3" ? (
                              <Database className="h-5 w-5 text-blue-600" />
                            ) : (
                              <MessageSquare className="h-5 w-5 text-purple-600" />
                            )}
                            <h3 className="font-semibold text-gray-900">{server.name}</h3>
                            <Badge variant="outline" className="text-green-600 border-green-600">
                              {server.status}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {server.server_type.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">{server.description}</p>
                          <div className="flex gap-4 mt-1">
                            <p className="text-xs text-gray-400">Created: {new Date(server.created_at).toLocaleDateString()}</p>
                            {server.last_used_at && (
                              <p className="text-xs text-gray-400">Last used: {new Date(server.last_used_at).toLocaleString()}</p>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteServer(server.server_id);
                          }}
                          disabled={loading}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>)}

        {/* Tools Tab */}
        {activeTab === "tools" && (<div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Available Tools */}
            <Card>
              <CardHeader>
                <CardTitle>Available Tools</CardTitle>
                <CardDescription>
                  Select a tool to execute with custom parameters
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {tools.map((tool) => (
                  <div
                    key={tool.name}
                    className={`p-3 border rounded cursor-pointer transition-all ${
                      selectedTool === tool.name
                        ? "border-purple-500 bg-purple-50"
                        : "border-gray-200 hover:border-purple-300"
                    }`}
                    onClick={() => {
                      setSelectedTool(tool.name);
                      setToolParams({});
                      setResult(null);
                    }}
                  >
                    <h4 className="font-medium text-gray-900">{tool.name}</h4>
                    <p className="text-sm text-gray-600">{tool.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Tool Execution */}
            <Card>
              <CardHeader>
                <CardTitle>Execute Tool</CardTitle>
                <CardDescription>
                  {selectedTool ? `Configure and run ${selectedTool}` : "Select a tool to execute"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedToolSchema && (
                  <>
                    {Object.entries(selectedToolSchema.inputSchema.properties).map(([paramName, paramSchema]: [string, any]) => (
                      <div key={paramName}>
                        <Label>
                          {paramName}
                          {selectedToolSchema.inputSchema.required?.includes(paramName) && (
                            <span className="text-red-500 ml-1">*</span>
                          )}
                        </Label>
                        {renderToolParameterInput(paramName, paramSchema)}
                        <p className="text-xs text-gray-500 mt-1">{paramSchema.description}</p>
                      </div>
                    ))}
                    
                    <Button
                      onClick={executeTool}
                      disabled={executing}
                      className="w-full"
                    >
                      {executing ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Play className="h-4 w-4 mr-2" />
                      )}
                      Execute
                    </Button>

                    {result && (
                      <div className={`p-4 rounded-lg ${result.success ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}>
                        <div className="flex items-start gap-2 mb-2">
                          {result.success ? (
                            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                          )}
                          <div className="flex-1">
                            <h4 className={`font-semibold ${result.success ? "text-green-900" : "text-red-900"}`}>
                              {result.success ? "Success" : "Error"}
                            </h4>
                            {result.error && (
                              <p className="text-sm text-red-700 mt-1">{result.error}</p>
                            )}
                          </div>
                        </div>
                        {result.content && (
                          <pre className="text-xs bg-white p-3 rounded border overflow-auto max-h-64">
                            {JSON.stringify(result.content, null, 2)}
                          </pre>
                        )}
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>)}

        {/* Resources Tab */}
        {activeTab === "resources" && (<div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Available Resources</CardTitle>
              <CardDescription>
                Browse resources exposed by the MCP server
              </CardDescription>
            </CardHeader>
            <CardContent>
              {resources.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No resources available</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {resources.map((resource) => (
                    <div key={resource.uri} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">{resource.name}</h3>
                        {resource.mimeType && (
                          <Badge variant="outline">{resource.mimeType}</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{resource.description}</p>
                      <p className="text-xs text-gray-400 font-mono">{resource.uri}</p>
                      {Object.keys(resource.metadata).length > 0 && (
                        <div className="mt-3 p-2 bg-gray-50 rounded">
                          <p className="text-xs text-gray-500 mb-1">Metadata:</p>
                          <pre className="text-xs text-gray-700">
                            {JSON.stringify(resource.metadata, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>)}
      </div>
    </div>
  );
}


'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@synteraiq/design-system';
import { Workflow, Zap, Code, Share2, Info } from 'lucide-react';

export default function WorkflowsPage() {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Workflow className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold">Advanced Workflows</h1>
        </div>
        <p className="text-muted-foreground">
          Build complex automation workflows using Node-RED's visual flow editor
        </p>
      </div>

      {/* Quick Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              <CardTitle className="text-base">4,000+ Nodes</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Access thousands of pre-built integrations and functions
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Code className="w-5 h-5 text-blue-500" />
              <CardTitle className="text-base">Custom Logic</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Write JavaScript functions for advanced data transformation
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-green-500" />
              <CardTitle className="text-base">Connected</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Seamlessly integrated with your SynteraIQ connectors
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Quick Start Guide */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-primary" />
            <CardTitle>Quick Start</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
            <li>Drag nodes from the left palette onto the canvas</li>
            <li>Connect nodes by dragging from output (right) to input (left)</li>
            <li>Double-click nodes to configure them</li>
            <li>Click <strong>Deploy</strong> (top right) to activate your flow</li>
            <li>Use <strong>Debug</strong> node to see output in the right sidebar</li>
          </ol>
        </CardContent>
      </Card>

      {/* Node-RED Editor */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <span>Flow Editor</span>
            <a 
              href="http://localhost:1880" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm font-normal text-primary hover:underline"
            >
              Open in new window →
            </a>
          </CardTitle>
          <CardDescription>
            Build and deploy your automation workflows visually
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="w-full h-[800px] bg-gray-50 border rounded-lg overflow-hidden">
            <iframe
              src="http://localhost:1880"
              className="w-full h-full border-0"
              title="Node-RED Workflow Editor"
              allow="clipboard-read; clipboard-write"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"
            />
          </div>
          <div className="p-4 text-sm text-muted-foreground text-center">
            💡 If the editor doesn't load, click "Open in new window" above or visit{' '}
            <a href="http://localhost:1880" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              http://localhost:1880
            </a>
          </div>
        </CardContent>
      </Card>

      {/* Example Flows */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Example Use Cases</CardTitle>
          <CardDescription>
            Common workflows you can build with Node-RED
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-2">📊 Data Sync</h4>
              <p className="text-sm text-muted-foreground">
                Automatically sync data between your CRM and database on schedule
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-2">🔔 Smart Notifications</h4>
              <p className="text-sm text-muted-foreground">
                Send contextual alerts to Slack based on custom business rules
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-2">🤖 AI Processing</h4>
              <p className="text-sm text-muted-foreground">
                Process documents with AI and store results in S3
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-2">🔄 Multi-System Integration</h4>
              <p className="text-sm text-muted-foreground">
                Chain multiple APIs and services in complex workflows
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


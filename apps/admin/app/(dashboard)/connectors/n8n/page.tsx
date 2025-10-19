'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@synteraiq/design-system';
import { Zap, Sparkles, Globe, Shield, Info, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function N8nPage() {
  const [embedError, setEmbedError] = React.useState(false);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Zap className="w-8 h-8 text-yellow-500" />
          <h1 className="text-3xl font-bold">n8n Automation Studio</h1>
        </div>
        <p className="text-muted-foreground">
          Professional workflow automation with 400+ pre-built integrations
        </p>
      </div>

      {/* Quick Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              <CardTitle className="text-base">400+ Integrations</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Pre-built nodes for Slack, Google, Airtable, and more
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-500" />
              <CardTitle className="text-base">Visual Builder</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Drag-and-drop interface similar to Zapier and Make
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-green-500" />
              <CardTitle className="text-base">Self-Hosted</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Your data stays on your infrastructure, fully private
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Info Banner */}
      {embedError && (
        <Card className="mb-6 border-yellow-500 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-yellow-900 mb-2">
                  Browser Security Restriction
                </p>
                <p className="text-sm text-yellow-800 mb-3">
                  n8n cannot be embedded due to iframe security policies. This is normal for security-conscious applications.
                </p>
                <Button asChild size="sm" className="bg-yellow-600 hover:bg-yellow-700">
                  <a href="http://localhost:5678" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open n8n in New Window
                  </a>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* n8n Editor - Try to embed */}
      <Card className="flex-1">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <span>n8n Workflow Editor</span>
            <a 
              href="http://localhost:5678" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm font-normal text-primary hover:underline flex items-center gap-2"
            >
              Open in full window
              <ExternalLink className="w-4 h-4" />
            </a>
          </CardTitle>
          <CardDescription>
            Build sophisticated automation workflows
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="w-full h-[800px] bg-gray-50 border rounded-lg overflow-hidden relative">
            <iframe
              src="http://localhost:5678"
              className="w-full h-full border-0"
              title="n8n Workflow Editor"
              allow="clipboard-read; clipboard-write"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals allow-popups-to-escape-sandbox"
              onError={() => setEmbedError(true)}
            />
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center bg-white/0">
              <div className="text-center p-8 pointer-events-auto hidden" id="fallback-message">
                <ExternalLink className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
                <h3 className="text-xl font-semibold mb-2">Open in New Window</h3>
                <p className="text-muted-foreground mb-4">
                  n8n works best in a dedicated browser window
                </p>
                <Button asChild>
                  <a href="http://localhost:5678" target="_blank" rel="noopener noreferrer">
                    Launch n8n Studio
                  </a>
                </Button>
              </div>
            </div>
          </div>
          <div className="p-4 text-sm text-muted-foreground text-center border-t bg-gray-50">
            💡 For the best experience, click "Open in full window" above to use n8n in a dedicated tab
          </div>
        </CardContent>
      </Card>

      {/* Features Comparison */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Why Use n8n?</CardTitle>
          <CardDescription>
            When to use n8n vs Node-RED vs your custom connectors
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                Custom Connectors
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                <li>✓ Core integrations (Slack, S3)</li>
                <li>✓ AI-native features</li>
                <li>✓ Full control</li>
                <li>✓ Strategic workflows</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <span className="w-2 h-2 bg-primary rounded-full"></span>
                Node-RED
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                <li>✓ 4,000+ community nodes</li>
                <li>✓ Developer-friendly</li>
                <li>✓ Embedded in SynteraIQ</li>
                <li>✓ JavaScript functions</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                n8n
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                <li>✓ 400+ polished integrations</li>
                <li>✓ Zapier-like UI</li>
                <li>✓ No-code friendly</li>
                <li>✓ Best for business users</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Popular Use Cases */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Popular n8n Workflows</CardTitle>
          <CardDescription>
            Examples of what you can build with n8n
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-2">🔔 Lead Notifications</h4>
              <p className="text-sm text-muted-foreground">
                New CRM lead → Enrich with data → Send to Slack → Create task
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-2">📊 Report Generation</h4>
              <p className="text-sm text-muted-foreground">
                Schedule → Pull analytics → Generate PDF → Email to team
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-2">🔄 Data Sync</h4>
              <p className="text-sm text-muted-foreground">
                Airtable update → Transform data → Sync to database → Log
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-2">🤖 AI Content</h4>
              <p className="text-sm text-muted-foreground">
                Webhook trigger → Call OpenAI → Post to social → Save to S3
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


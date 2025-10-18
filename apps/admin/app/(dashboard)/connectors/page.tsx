/**
 * Connectors Overview/Landing Page
 */

'use client';

import React from 'react';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@synteraiq/design-system';
import { ArrowRight, Plug, Play, Zap } from 'lucide-react';
import Link from 'next/link';

export default function ConnectorsPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-4 py-12">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              <Plug className="w-10 h-10 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold">Connectors</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Integrate with external systems to automate workflows and sync data seamlessly
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <Button asChild size="lg">
              <Link href="/connectors/marketplace">
                Browse Marketplace
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/connectors/connections">
                My Connections
              </Link>
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
                <Plug className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle>Easy Setup</CardTitle>
              <CardDescription>
                Connect to external systems in minutes with our simple setup wizard
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle>Automated Workflows</CardTitle>
              <CardDescription>
                Trigger actions automatically based on events and schedules
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center mb-4">
                <Play className="w-6 h-6 text-purple-600" />
              </div>
              <CardTitle>Execute Actions</CardTitle>
              <CardDescription>
                Run connector actions manually or programmatically via workflows
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>Choose where you want to begin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild variant="ghost" className="w-full justify-start h-auto py-4">
              <Link href="/connectors/marketplace">
                <div className="flex items-start gap-3">
                  <Plug className="w-5 h-5 mt-0.5" />
                  <div className="text-left">
                    <p className="font-medium">Browse Connector Marketplace</p>
                    <p className="text-sm text-muted-foreground">
                      Discover available integrations for Slack, Google Drive, and more
                    </p>
                  </div>
                </div>
              </Link>
            </Button>

            <Button asChild variant="ghost" className="w-full justify-start h-auto py-4">
              <Link href="/connectors/connections">
                <div className="flex items-start gap-3">
                  <Play className="w-5 h-5 mt-0.5" />
                  <div className="text-left">
                    <p className="font-medium">Manage My Connections</p>
                    <p className="text-sm text-muted-foreground">
                      View, test, and manage your configured integrations
                    </p>
                  </div>
                </div>
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Available Connectors Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Available Connectors</CardTitle>
            <CardDescription>Current integrations you can connect to</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: 'Slack', icon: '💬', category: 'Communication' },
                { name: 'Google Drive', icon: '📁', category: 'Cloud Storage' },
                { name: 'Salesforce', icon: '☁️', category: 'CRM' },
                { name: 'More Coming', icon: '➕', category: 'Stay tuned' },
              ].map((connector) => (
                <div
                  key={connector.name}
                  className="p-4 border rounded-lg text-center hover:bg-accent transition-colors"
                >
                  <div className="text-3xl mb-2">{connector.icon}</div>
                  <p className="font-medium text-sm">{connector.name}</p>
                  <p className="text-xs text-muted-foreground">{connector.category}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


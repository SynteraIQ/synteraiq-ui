'use client';

import React from 'react';
import { Card, Badge, HeaderV2, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import {
  BookOpen,
  FileText,
  Search,
  MessageSquare,
  Database,
  Shield,
} from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

// Main KnowledgeIQ Landing Component
export function KnowledgeIQLanding() {
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const { SidebarButton } = useIqPanel();

  const quickActions = [
    {
      id: 'search-docs',
      label: '📖 Search Documents',
      userPrompt: 'Search documentation',
      description: 'Find information in DocumentIQ',
    },
    {
      id: 'ask-question',
      label: '❓ Ask Questions',
      userPrompt: 'Ask me a question about our documentation',
      description: 'Get AI-powered answers',
    },
    {
      id: 'browse-categories',
      label: '📂 Browse Categories',
      userPrompt: 'Show me document categories',
      description: 'Explore organized content',
    },
    {
      id: 'upload-docs',
      label: '📤 Upload Documents',
      userPrompt: 'How can I upload documents?',
      description: 'Add new documentation',
    },
  ];

  return (
    <IQPanelView
      quickActions={quickActions}
      inputPlaceholder="Search knowledge base, ask questions, or explore documentation..."
    >
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        rightElements={<SidebarButton />}
      />

      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-2">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">Knowledge IQ</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Centralized intelligence for all your knowledge management needs
          </p>
        </div>

        {/* DocumentIQ Module */}
        <div className="max-w-2xl mx-auto">
          <Card className="hover:shadow-md transition-all hover:border-primary/50 hover:bg-primary/5 cursor-pointer"
            onClick={() => window.location.href = '/docs'}>
            <div className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="p-3 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-semibold text-foreground">DocumentIQ</h2>
                    <Badge variant="default" className="text-xs px-2 py-1">
                      ✓ Active
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Intelligent document management and search with AI-powered capabilities
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <Search className="w-4 h-4 text-primary/60 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Smart Search</p>
                          <p className="text-xs text-muted-foreground">Find documents instantly</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MessageSquare className="w-4 h-4 text-primary/60 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">AI Q&A</p>
                          <p className="text-xs text-muted-foreground">Ask questions, get answers</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <Database className="w-4 h-4 text-primary/60 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Categories</p>
                          <p className="text-xs text-muted-foreground">Organized by type</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Shield className="w-4 h-4 text-primary/60 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Version Control</p>
                          <p className="text-xs text-muted-foreground">Track document changes</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </IQPanelView>
  );
}
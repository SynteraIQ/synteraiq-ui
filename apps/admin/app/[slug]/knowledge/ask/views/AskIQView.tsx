'use client';

import { HeaderV2, IQPanelView, useIqPanel, Button, Badge } from '@synteraiq/design-system';
import {
  MessageCircle,
  Sparkles,
  BookOpen,
  TrendingUp
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { useState, useEffect } from 'react';
import React from 'react';
import { TopicsSidebar } from '../sidebars/TopicsSidebar';
import { KnowledgeFAQSidebar } from '../sidebars/KnowledgeFAQSidebar';

interface AskIQViewProps {
  slug: string;
}

interface KnowledgeDocument {
  id: string;
  title: string;
  status: string;
  created_at: string;
  updated_at: string;
  summary?: string;
  page_count?: number;
  file_size?: number;
  file_type?: string;
}

export function AskIQView({ slug }: AskIQViewProps) {
  const router = useRouter();
  const { smartGoBack, navigateToBreadcrumb } = useSmartNavigation();
  const { handleActionExecution, SidebarButton, LeftSidebarButton, setActiveLeftSidebarTabById, setIsLeftSidebarOpen } = useIqPanel();

  // Custom breadcrumbs with account name formatting
  const breadcrumbs = React.useMemo(() => {
    // Format account name from slug
    const accountName = slug
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    return [
      {
        label: accountName,
        path: `/${slug}`,
        isClickable: true
      },
      {
        label: 'Knowledge',
        path: `/${slug}/knowledge`,
        isClickable: true
      },
      {
        label: 'Ask',
        path: `/${slug}/knowledge/ask`,
        isClickable: false
      }
    ];
  }, [slug]);

  // State
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
  const [documentTypeFilter, setDocumentTypeFilter] = useState<string>('all');

  // Fetch documents
  const { data: documentsData, isLoading, error, refetch } = useFetchKnowledgeDocuments({
    page: 1,
    page_size: 100, // Get more documents at once for the sidebar
  });

  // Filter documents - only show ready documents for asking questions
  const filteredDocuments = React.useMemo(() => {
    let filtered = (documentsData?.documents || []).filter(doc =>
      doc.status === 'ready' || doc.status === 'published' || doc.status === 'approved'
    );

    // Apply document type filter
    if (documentTypeFilter !== 'all') {
      filtered = filtered.filter(doc => {
        const docTitle = doc.title?.toLowerCase() || '';
        const docType = doc.type?.toLowerCase() || '';
        const tags = doc.tags || [];

        switch (documentTypeFilter) {
          case 'sop':
            return docTitle.includes('sop') || docType === 'sop' || tags.includes('SOP');
          case 'manual':
            return docTitle.includes('manual') || docType === 'manual' || tags.includes('Manual');
          case 'policy':
            return docTitle.includes('policy') || docType === 'policy' || tags.includes('Policy');
          case 'guideline':
            return docTitle.includes('guideline') || docType === 'guideline' || tags.includes('Guideline');
          case 'template':
            return docTitle.includes('template') || docType === 'template' || tags.includes('Template');
          default:
            return true;
        }
      });
    }

    return filtered;
  }, [documentsData?.documents, documentTypeFilter]);

  // Auto-refresh periodically
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 10000);
    return () => clearInterval(interval);
  }, [refetch]);

  // Calculate stats
  const stats = {
    total: documentsData?.documents?.length || 0,
    ready: filteredDocuments.length,
    selected: selectedDocuments.size
  };

  // Handle asking questions through IQ Panel
  const handleAskQuestion = (question: string) => {
    if (!question.trim()) return;

    // Create context based on selected documents or all
    let context = '';
    if (selectedDocuments.size > 0) {
      const selectedDocs = filteredDocuments.filter(d => selectedDocuments.has(d.id));
      context = `Analyzing ${selectedDocuments.size} selected documents: ${selectedDocs.map(d => d.title).join(', ')}. Question: ${question}`;
    } else {
      context = `Analyzing all ${stats.ready} ready documents. Question: ${question}`;
    }

    // Use handleActionExecution to send to IQ Panel chat
    handleActionExecution({
      id: 'ask-documents',
      label: 'Ask about documents',
      userPrompt: context
    });
  };

  // Handle document selection
  const toggleDocumentSelection = (docId: string) => {
    const newSelection = new Set(selectedDocuments);
    if (newSelection.has(docId)) {
      newSelection.delete(docId);
    } else {
      newSelection.add(docId);
    }
    setSelectedDocuments(newSelection);
  };



  // Quick actions for multi-document analysis
  const quickActions = [
    {
      id: 'compare',
      label: 'Compare Documents',
      icon: <TrendingUp className="h-4 w-4" />,
      userPrompt: 'Compare and highlight the differences between all documents',
      disabled: stats.ready === 0
    },
    {
      id: 'summarize',
      label: 'Summarize All',
      icon: <BookOpen className="h-4 w-4" />,
      userPrompt: 'Provide a comprehensive summary of all documents',
      disabled: stats.ready === 0
    },
    {
      id: 'insights',
      label: 'Key Insights',
      icon: <Sparkles className="h-4 w-4" />,
      userPrompt: 'What are the key insights and important points from all documents?',
      disabled: stats.ready === 0
    },
    {
      id: 'common-themes',
      label: 'Common Themes',
      icon: <MessageCircle className="h-4 w-4" />,
      userPrompt: 'Identify the common themes and patterns across all documents',
      disabled: stats.ready === 0
    }
  ];


  // Right sidebar tabs - similar to Proposals pattern
  const sidebarTabs = [
    {
      id: 'faq',
      label: 'FAQ',
      component: <KnowledgeFAQSidebar />
    },
    {
      id: 'quick-actions',
      label: 'Quick Actions',
      component: (
        <div className="space-y-4">
          {/* Header */}
          <div className="px-4 py-3 border-b">
            <h3 className="text-sm font-medium">Quick Actions</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Common document analysis tasks
            </p>
          </div>

          {/* Actions */}
          <div className="px-4">
            <div className="space-y-2">
              {quickActions.map((action) => (
                <Button
                  key={action.id}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-xs"
                  onClick={() => handleAskQuestion(action.userPrompt)}
                  disabled={action.disabled}
                >
                  {action.icon}
                  <span className="ml-2">{action.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'stats',
      label: 'Statistics',
      component: (
        <div className="space-y-4">
          {/* Header */}
          <div className="px-4 py-3 border-b">
            <h3 className="text-sm font-medium">Document Statistics</h3>
          </div>

          {/* Stats */}
          <div className="px-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Documents</span>
                <span className="font-medium">{stats.total}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ready for Q&A</span>
                <span className="font-medium text-green-600">{stats.ready}</span>
              </div>
              {stats.selected > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Selected</span>
                  <span className="font-medium text-primary">{stats.selected}</span>
                </div>
              )}
            </div>
            {stats.selected > 0 && (
              <div className="pt-3 mt-3 border-t">
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full text-xs"
                  onClick={() => setSelectedDocuments(new Set())}
                >
                  Clear Selection
                </Button>
              </div>
            )}
          </div>
        </div>
      )
    }
  ];


  // Left sidebar tabs - flexible array for multiple tabs
  const leftSidebarTabs = [
    {
      id: 'topics',
      label: 'Topics',
      component: (
        <TopicsSidebar
          documents={filteredDocuments}
          selectedDocuments={selectedDocuments}
          onDocumentSelect={toggleDocumentSelection}
          onSelectAll={() => {
            if (selectedDocuments.size === filteredDocuments.length) {
              setSelectedDocuments(new Set());
            } else {
              setSelectedDocuments(new Set(filteredDocuments.map(d => d.id)));
            }
          }}
        />
      )
    },
    // Add more tabs here as needed
    // { id: 'filters', label: 'Filters', component: <FiltersSidebar /> },
    // { id: 'history', label: 'History', component: <HistorySidebar /> },
  ];

  return (
    <IQPanelView
      quickActions={quickActions}
      sidebarTabs={sidebarTabs}
      leftSidebarTabs={leftSidebarTabs}
      isLeftSidebarOpenByDefault={true}
      shouldShowLeftSidebarHeader={true}
      shouldShowSidebarHeader={true}
      isSidebarOpenByDefault={false}
      inputPlaceholder={selectedDocuments.size > 0
        ? `Ask across ${selectedDocuments.size} selected topics...`
        : `Ask questions across all topics...`}
    >
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        leftElements={<LeftSidebarButton />}
        rightElements={<SidebarButton />}
      />

      <div className="px-4 py-1">
        {/* Document Type Filter */}
        <div className="flex items-center gap-1 mb-4">
            <Button
              variant={documentTypeFilter === 'all' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('all')}
            >
              All Documents
            </Button>
            <Button
              variant={documentTypeFilter === 'sop' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('sop')}
            >
              SOPs
            </Button>
            <Button
              variant={documentTypeFilter === 'manual' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('manual')}
            >
              Manuals
            </Button>
            <Button
              variant={documentTypeFilter === 'policy' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('policy')}
            >
              Policies
            </Button>
            <Button
              variant={documentTypeFilter === 'guideline' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('guideline')}
            >
              Guidelines
            </Button>
            <Button
              variant={documentTypeFilter === 'template' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('template')}
            >
              Templates
            </Button>
          </div>

        {/* Chat Focus Message */}
        <div className="flex items-center justify-center py-8">
          <div className="text-center max-w-2xl mx-auto space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-center">
              <MessageCircle className="h-10 w-10 text-primary" />
            </div>

            <p className="text-muted-foreground text-sm">
              {selectedDocuments.size > 0
                ? `Searching across ${selectedDocuments.size} selected ${documentTypeFilter !== 'all' ? documentTypeFilter : ''} topics`
                : `Searching across all ${documentTypeFilter !== 'all' ? documentTypeFilter : ''} topics in the knowledge base`}
            </p>
          </div>

          {/* Quick Start Suggestions */}
          <div className="pt-8">
            <p className="text-xs text-muted-foreground mb-4">Try asking:</p>
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                onClick={() => handleAskQuestion('What are the maintenance procedures?')}
                className="px-4 py-2 text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors"
              >
                What are the maintenance procedures?
              </button>
              <button
                onClick={() => handleAskQuestion('Show me the safety guidelines')}
                className="px-4 py-2 text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors"
              >
                Show me the safety guidelines
              </button>
              <button
                onClick={() => handleAskQuestion('How do I troubleshoot system errors?')}
                className="px-4 py-2 text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors"
              >
                How do I troubleshoot system errors?
              </button>
              <button
                onClick={() => handleAskQuestion('What are the compliance requirements?')}
                className="px-4 py-2 text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors"
              >
                What are the compliance requirements?
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    </IQPanelView>
  );
}
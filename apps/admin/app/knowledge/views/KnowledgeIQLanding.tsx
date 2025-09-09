'use client';

import React from 'react';
import Link from 'next/link';
import { Button, Card, Badge, HeaderV2, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import {
  BookOpen,
  FileText,
  Search,
  MessageSquare,
  Database,
  Workflow,
  Target,
  Brain,
  Users,
  Lightbulb,
  Shield,
  BarChart3,
} from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

// KnowledgeIQ Module tile component
function KnowledgeIQModuleTile({
  href,
  title,
  desc,
  bullets,
  icon: Icon,
  badge,
  disabled = false
}: {
  href: string;
  title: string;
  desc: string;
  bullets: string[];
  icon: React.ComponentType<any>;
  badge?: string;
  disabled?: boolean;
}) {
  const content = (
    <Card className={`h-full transition-all group ${disabled
      ? 'opacity-50 bg-muted/20'
      : badge === 'Active'
        ? 'hover:shadow-md hover:border-primary/50 hover:bg-primary/5'
        : 'hover:shadow-sm hover:border-primary/20'
      }`}>
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className={`p-1.5 rounded-lg transition-colors ${badge === 'Active'
            ? 'bg-gradient-to-br from-primary/20 to-primary/10'
            : 'bg-muted'
            }`}>
            <Icon className={`w-4 h-4 ${badge === 'Active' ? 'text-primary' : 'text-muted-foreground'}`} />
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-sm font-semibold text-foreground flex-shrink-0">{title}</h3>
              {badge && (
                <Badge
                  variant={badge === 'Active' ? 'default' : 'outline'}
                  className={`text-xs px-1.5 py-0.5 whitespace-nowrap flex-shrink-0 ${badge === 'Active' ? '' : 'border-muted-foreground/30'
                    }`}
                >
                  {badge === 'Active' ? '✓ Active' : badge === 'Future' ? '🔮 Future' : `🔜 ${badge}`}
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mb-2">{desc}</p>
          </div>
        </div>
        <div className="space-y-1 pl-8">
          {bullets.slice(0, 3).map((bullet, i) => (
            <div key={i} className="text-xs text-muted-foreground flex items-start gap-1">
              <span className="text-primary/60 mt-0.5">›</span>
              <span>{bullet}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );

  if (disabled) {
    return <div className="cursor-not-allowed">{content}</div>;
  }

  return (
    <Link href={href} className="block">
      {content}
    </Link>
  );
}

// Main KnowledgeIQ Landing Component
export function KnowledgeIQLanding() {
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const { SidebarButton } = useIqPanel();

  const quickActions = [
    {
      id: 'search-docs',
      label: '📖 Search Documents',
      userPrompt: 'Search documentation',
      description: 'Find information in DocsIQ',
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

        {/* Core Knowledge Modules */}
        <div>
          <h3 className="text-xs font-medium text-foreground mb-2">Knowledge Intelligence Modules</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <KnowledgeIQModuleTile
              href="/docs"
              title="DocsIQ"
              desc="Document intelligence & management"
              bullets={["Smart document search", "AI-powered Q&A", "Category organization", "Version control"]}
              icon={FileText}
              badge="Active"
            />
            <KnowledgeIQModuleTile
              href="/conversation"
              title="ConversationIQ"
              desc="Intelligent chat & dialogue"
              bullets={["Natural language queries", "Context-aware responses", "Multi-turn conversations", "Smart suggestions"]}
              icon={MessageSquare}
              badge="Future"
              disabled={true}
            />
            <KnowledgeIQModuleTile
              href="/data"
              title="DataIQ"
              desc="Structured data intelligence"
              bullets={["Database queries", "Data visualization", "Pattern recognition", "Automated insights"]}
              icon={Database}
              badge="Future"
              disabled={true}
            />
          </div>
        </div>

        {/* Advanced Knowledge Capabilities */}
        <div>
          <h3 className="text-xs font-medium text-foreground mb-2">Advanced Capabilities</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <KnowledgeIQModuleTile
              href="/workflow-knowledge"
              title="WorkflowIQ"
              desc="Process knowledge automation"
              bullets={["Process documentation", "Workflow intelligence", "Best practices"]}
              icon={Workflow}
              badge="Future"
              disabled={true}
            />
            <KnowledgeIQModuleTile
              href="/learning"
              title="LearningIQ"
              desc="Adaptive learning intelligence"
              bullets={["Personalized learning", "Knowledge gaps", "Skill tracking"]}
              icon={Brain}
              badge="Future"
              disabled={true}
            />
            <KnowledgeIQModuleTile
              href="/collaboration"
              title="CollabIQ"
              desc="Collaborative knowledge"
              bullets={["Team knowledge", "Shared expertise", "Collective intelligence"]}
              icon={Users}
              badge="Future"
              disabled={true}
            />
            <KnowledgeIQModuleTile
              href="/innovation"
              title="InnovationIQ"
              desc="Innovation knowledge hub"
              bullets={["Idea management", "Research insights", "Innovation tracking"]}
              icon={Lightbulb}
              badge="Future"
              disabled={true}
            />
          </div>
        </div>

        {/* Specialized Knowledge Domains */}
        <div>
          <h3 className="text-xs font-medium text-foreground mb-2">Specialized Domains</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <KnowledgeIQModuleTile
              href="/compliance-knowledge"
              title="ComplianceIQ"
              desc="Regulatory & compliance knowledge"
              bullets={["Policy documentation", "Compliance tracking", "Audit support", "Risk assessment"]}
              icon={Shield}
              badge="Future"
              disabled={true}
            />
            <KnowledgeIQModuleTile
              href="/analytics-knowledge"
              title="AnalyticsIQ"
              desc="Business intelligence knowledge"
              bullets={["Report templates", "Analytics insights", "Performance metrics", "Data stories"]}
              icon={BarChart3}
              badge="Future"
              disabled={true}
            />
            <KnowledgeIQModuleTile
              href="/operations-knowledge"
              title="OperationsIQ"
              desc="Operational knowledge base"
              bullets={["Standard procedures", "Operational guides", "Troubleshooting", "Best practices"]}
              icon={Target}
              badge="Future"
              disabled={true}
            />
          </div>
        </div>
      </div>
    </IQPanelView>
  );
}
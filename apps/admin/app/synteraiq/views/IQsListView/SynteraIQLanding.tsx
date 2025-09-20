'use client';

import React, { useState, useEffect } from 'react';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IQPanelView } from '@synteraiq/design-system';
import {
  BookOpenCheck,
  ShieldCheck,
  Brain,
  TrendingUp,
  MapPin,
  HardHat,
  Workflow,
  FileText,
  Shield,
  Activity,
  Link as LinkIcon,
  MessageSquare,
  BarChart3,
  Smartphone,
  Wrench,
  Lock,
  Layers,
} from 'lucide-react';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState';
import { useHasWorkspaces } from '@/src/features/workspace/hooks/useWorkspaces';
import { useAuth } from '@/src/providers/AuthContext';

// IQ Module tile component
function IQModuleTile({
  href,
  title,
  desc,
  bullets,
  icon: Icon,
  badge,
  disabled = false,
  size = 'default'
}: {
  href: string;
  title: string;
  desc: string;
  bullets: string[];
  icon: React.ComponentType<any>;
  badge?: string;
  disabled?: boolean;
  size?: 'default' | 'large';
}) {
  const isLarge = size === 'large';
  const content = (
    <div className={`border rounded-lg h-full transition-all ${
      isLarge ? 'px-4 py-3' : 'px-3 py-2'
    } ${disabled
      ? 'opacity-40 bg-muted/10 border-muted'
      : badge === 'Active'
        ? 'hover:shadow-sm hover:border-primary/40 hover:bg-primary/[0.02] border-border'
        : 'hover:shadow-sm hover:border-border hover:bg-muted/20 border-border'
      }`}>
      <div className={`flex items-center ${isLarge ? 'gap-3' : 'gap-2'}`}>
        <Icon className={`${isLarge ? 'w-5 h-5' : 'w-4 h-4'} ${badge === 'Active' ? 'text-primary' : 'text-muted-foreground'}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className={`${isLarge ? 'text-sm' : 'text-xs'} font-medium text-foreground truncate`}>{title}</h3>
            {badge === 'Active' && (
              <div className={`${isLarge ? 'w-2 h-2' : 'w-1.5 h-1.5'} rounded-full bg-green-500 flex-shrink-0`} />
            )}
          </div>
          <p className={`${isLarge ? 'text-[11px]' : 'text-[10px]'} text-muted-foreground truncate`}>{desc}</p>
        </div>
      </div>
    </div>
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

// Main Landing Component
export function SynteraIQLanding({ userName = 'User' }: { userName?: string }) {
  const router = useRouter();
  const { hasWorkspaces, isLoading } = useHasWorkspaces();
  const { user } = useAuth();
  const [accountSlug, setAccountSlug] = useState<string>('');

  // Get account slug from localStorage
  useEffect(() => {
    if (user) {
      setAccountSlug(user.account_slug || '');
    }
  }, [user]);


  const quickActions = [
    // KnowledgeIQ quick actions
    {
      id: 'open-knowledge',
      label: '📚 Open KnowledgeIQ',
      href: `${accountSlug}/knowledge`,
      userPrompt: 'Open KnowledgeIQ',
      description: 'Access document management',
    },
    {
      id: 'upload-document',
      label: '⬆️ Upload Document',
      href: `${accountSlug}/knowledge/train`,
      userPrompt: 'Upload a new document',
      description: 'Add documents to KnowledgeIQ',
    },
    {
      id: 'knowledge-search',
      label: '🔍 Search Documents',
      href: `${accountSlug}/knowledge/search`,
      userPrompt: 'Search documents',
      description: 'Find information in KnowledgeIQ',
    },
    // CapEx quick actions
    {
      id: 'go-to-capex',
      label: '💰 Go to CapEx',
      href: `${accountSlug}/finance/capex`,
      userPrompt: 'Take me to the CapEx page',
      description: 'Navigate to Capital Expenditure management',
    },
    {
      id: 'view-proposals',
      label: '📋 View Proposals',
      href: `${accountSlug}/finance/capex/proposals`,
      userPrompt: 'Show me all proposals',
      description: 'Browse all CapEx proposals',
    },
    {
      id: 'help',
      label: '❓ Get Help',
      userPrompt: 'How can I get started with SynteraIQ?',
      description: 'Get help and guidance',
    },
  ];

  return (
    <IQPanelView
      quickActions={quickActions} inputPlaceholder="Ask SynteraIQ anything or type 'take me to capex'..."
    >
      {/* Show empty state if no workspaces */}
      {!isLoading && !hasWorkspaces ? (
        <EmptyWorkspaceState
          userName={userName}
          onCreateWorkspace={() => {
            const path = accountSlug ? `/${accountSlug}/account/workspace?action=create` : '/account/workspace?action=create';
            router.push(path);
          }}
        />
      ) : (
        <div className="container mx-auto px-4 py-1 space-y-2 max-w-7xl">

          {/* Hero Section - Compact */}
          <div className="text-center py-1">
            <div className="inline-flex items-center gap-1.5 mb-0.5">
              <div className="p-1 bg-gradient-to-br from-primary/20 to-primary/10 rounded-md">
                <Brain className="h-3.5 w-3.5 text-primary" />
              </div>
              <h1 className="text-base font-semibold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                SynteraIQ - Enterprise IQ Platform
              </h1>
            </div>
            <p className="text-[10px] text-muted-foreground">Role-based • Context-aware • Governed Pipelines</p>
          </div>

          {/* Product IQs - Governed Pipelines */}
          <div>
            <h3 className="text-[11px] font-medium text-muted-foreground mb-1.5">PRODUCTS</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <IQModuleTile
                href={`${accountSlug}/knowledge`}
                title="KnowledgeIQ"
                desc="(Upload → Review → Publish) → (Feedback → Assure → Recommend)"
                bullets={["End-to-end document intelligence with AI quality assurance"]}
                icon={BookOpenCheck}
                badge="Active"
                disabled={false}
                size="large"
              />
              <IQModuleTile
                href={`${accountSlug}/finance/capex`}
                title="CapExIQ"
                desc="Upload → Proposal → Review → Approve"
                bullets={["CapEx workflow with multi-level approvals and audit trail"]}
                icon={TrendingUp}
                badge="Active"
                disabled={false}
                size="large"
              />
              <IQModuleTile
                href="/field"
                title="FieldIQ"
                desc="Checklist → Execute → Incident → Dashboard"
                bullets={["Digital field operations with real-time tracking"]}
                icon={MapPin}
                badge="Coming Soon"
                disabled={true}
                size="large"
              />
              <IQModuleTile
                href="/safety"
                title="SafetyIQ"
                desc="Incident → Checklist → Daily Report → Submission"
                bullets={["Safety management with automated compliance reporting"]}
                icon={HardHat}
                badge="Coming Soon"
                disabled={true}
                size="large"
              />
            </div>
          </div>

          {/* Platform */}
          <div className="mt-4">
            <h3 className="text-[11px] font-medium text-muted-foreground mb-1.5">PLATFORM</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              <IQModuleTile
                href={`${accountSlug}/account/compliance`}
                title="Governance"
                desc="RBAC, Policies, Tenant Isolation, Audit"
                bullets={["Role-based access control", "Policy enforcement", "Audit trails"]}
                icon={ShieldCheck}
                badge="Active"
              />
              <IQModuleTile
                href="/workflow"
                title="Workflow"
                desc="Orchestration & auto-healing pipelines"
                bullets={["Process automation", "Self-healing workflows", "Pipeline management"]}
                icon={Workflow}
                badge="Coming Soon"
                disabled={true}
              />
              <IQModuleTile
                href="/templates"
                title="Templates"
                desc="Prebuilt & customizable playbooks"
                bullets={["Ready-to-use templates", "Custom playbooks", "Best practices"]}
                icon={FileText}
                badge="Coming Soon"
                disabled={true}
              />
              <IQModuleTile
                href="/trust"
                title="Trust"
                desc="Continuous validation, retraining, assurance"
                bullets={["Model validation", "Continuous retraining", "Quality assurance"]}
                icon={Shield}
                badge="Coming Soon"
                disabled={true}
              />
              <IQModuleTile
                href="/pulse"
                title="Pulse"
                desc="Monitoring adoption, MTTR, accuracy, ROI"
                bullets={["Adoption metrics", "Performance monitoring", "ROI tracking"]}
                icon={Activity}
                badge="Coming Soon"
                disabled={true}
              />
              <IQModuleTile
                href="/connectors"
                title="Connectors"
                desc="Secure integrations with enterprise systems"
                bullets={["S3, OneDrive, GDrive", "SharePoint, Confluence, Jira", "ERP, CRM integration"]}
                icon={LinkIcon}
                badge="Coming Soon"
                disabled={true}
              />
              <IQModuleTile
                href="/chat"
                title="Chat (Unified AI UI)"
                desc="Chat-first, mobile-first, offline-capable"
                bullets={["Conversational interface", "Mobile optimized", "Offline support"]}
                icon={MessageSquare}
                badge="Coming Soon"
                disabled={true}
              />
            </div>
          </div>

          {/* InsightsIQ */}
          <div className="mt-4">
            <h3 className="text-[11px] font-medium text-muted-foreground mb-1.5">INSIGHTS</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <IQModuleTile
                href="/insights"
                title="InsightsIQ"
                desc="Resolution → Governance → ROI → LLM Assurance"
                bullets={["Rich dashboards for cycle times, MTTR, adoption, compliance, usage metrics"]}
                icon={BarChart3}
                badge="Coming Soon"
                disabled={true}
                size="large"
              />
            </div>
          </div>

          {/* Enterprise Essentials */}
          <div className="mt-4">
            <h3 className="text-[11px] font-medium text-muted-foreground mb-1.5">ENTERPRISE ESSENTIALS</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
              <IQModuleTile
                href="/mobile"
                title="Mobile & Offline"
                desc="Native apps, sync on reconnect, push notifications"
                bullets={["Work anywhere with offline-first architecture"]}
                icon={Smartphone}
                badge="Coming Soon"
                disabled={true}
              />
              <IQModuleTile
                href="/reliability"
                title="Reliability"
                desc="Auto-healing, failover, diagnostics"
                bullets={["Enterprise-grade troubleshooting and reliability"]}
                icon={Wrench}
                badge="Coming Soon"
                disabled={true}
              />
              <IQModuleTile
                href="/security"
                title="Security & Residency"
                desc="Data stays in enterprise, encryption, audit logs"
                bullets={["Complete data control within your environment"]}
                icon={Lock}
                badge="Coming Soon"
                disabled={true}
              />
              <IQModuleTile
                href="/extensibility"
                title="No Lock-In"
                desc="Multi-LLM, build-your-own IQs, extensible"
                bullets={["Freedom to choose and extend"]}
                icon={Layers}
                badge="Coming Soon"
                disabled={true}
              />
            </div>
          </div>

        </div>
      )}
    </IQPanelView>
  );
}
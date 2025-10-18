'use client';

import { IQPanel, IQPanelView, IQPanelViewType, Card, getPlaybookColors, PlaybookSubNav } from '@synteraiq/design-system';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { TrendingUp, DollarSign, CheckCircle, FolderKanban, FileText, BarChart3, ArrowUpRight, Lightbulb } from 'lucide-react';

const CapExInsightsView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/account/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');

  // Mock analytics data
  const analyticsData = {
    summary: {
      totalSpent: '₹127.5Cr',
      totalBudget: '₹150Cr',
      utilization: 85,
      avgROI: 142,
      activeProposals: 12,
      pendingApprovals: 3,
    }
  };

  return (
    <IQPanelView
      quickActions={[
        {
          id: 'create-proposal',
          label: 'Create Proposal',
          description: 'Start a new capital expenditure proposal',
          href: `${prefix}/finance/capex/proposals?view=create-proposal`
        },
        {
          id: 'pending-approvals',
          label: 'Pending Approvals',
          description: 'Review proposals awaiting approval',
          href: `${prefix}/finance/capex/approvals`
        },
        {
          id: 'view-projects',
          label: 'View Projects',
          description: 'Track capital investment projects',
          href: `${prefix}/finance/capex/projects`
        },
        {
          id: 'upload-aop',
          label: 'Upload AOP',
          description: 'Upload annual operating plan',
          href: `${prefix}/finance/capex/aop`
        }
      ]}
    >
      {/* Playbook Sub-Navigation */}
      <PlaybookSubNav
        playbook={{
          name: 'AI CapEx Assistant',
          slug: 'capex',
          color: colors.hex
        }}
        tabs={[
          { id: 'insights', label: 'AI Insights', route: '', description: 'Analytics dashboard' },
          { id: 'aop', label: 'AOP Upload', route: '/aop', description: 'Upload annual operating plan' },
          { id: 'projects', label: 'Projects', route: '/projects', description: 'Track projects' },
          { id: 'proposals', label: 'Proposals', route: '/proposals', description: 'Manage proposals' },
          { id: 'approvals', label: 'Approvals', route: '/approvals', description: 'Review approvals' },
          { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload & manage CapEx documents' },
          { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask questions about CapEx' }
        ]}
        baseHref={prefix + '/finance/capex'}
        currentPath={pathname}
        onNavigate={(path) => router.push(path)}
        onBack={() => router.push(`/${slug}/account`)}
      />

      <div className="px-4 py-3 space-y-4 max-w-7xl mx-auto">
        
        {/* Key Metrics */}
        <div>
          <Card className="p-4 border-l-4" style={{ borderLeftColor: colors.hex }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.hex}15` }}>
                <BarChart3 className="h-4 w-4" style={{ color: colors.hex }} />
              </div>
              <h3 className="text-sm font-semibold text-foreground">Key Metrics</h3>
            </div>
            
            <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
              {/* Total Spent - with progress bar */}
              <div className="p-3 rounded-lg bg-muted/30 hover:bg-muted/40 transition-all cursor-pointer group">
                <p className="text-xs text-muted-foreground mb-1">Total Spent</p>
                <p className="text-xl font-bold text-foreground">{analyticsData.summary.totalSpent}</p>
                <p className="text-xs text-muted-foreground mt-1">of {analyticsData.summary.totalBudget} budget</p>
                <div className="mt-2">
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div 
                      className="h-1.5 rounded-full transition-all duration-500 group-hover:opacity-80" 
                      style={{ 
                        width: `${analyticsData.summary.utilization}%`,
                        backgroundColor: colors.hex 
                      }}
                    />
                  </div>
                </div>
              </div>
              
              {/* Utilization - with status badge */}
              <div className="p-3 rounded-lg bg-muted/30 hover:bg-muted/40 transition-all cursor-pointer">
                <p className="text-xs text-muted-foreground mb-1">Utilization</p>
                <p className="text-xl font-bold text-foreground">{analyticsData.summary.utilization}%</p>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ 
                    backgroundColor: `${colors.hex}15`, 
                    color: colors.hex 
                  }}>
                    On track
                  </span>
                </div>
              </div>
              
              {/* Avg ROI - with trend */}
              <div className="p-3 rounded-lg bg-muted/30 hover:bg-muted/40 transition-all cursor-pointer">
                <p className="text-xs text-muted-foreground mb-1">Avg ROI</p>
                <p className="text-xl font-bold text-foreground">{analyticsData.summary.avgROI}%</p>
                <div className="flex items-center gap-1 mt-1">
                  <div className="flex items-center text-xs font-medium text-emerald-600">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    +12% YoY
                  </div>
                </div>
              </div>
              
              {/* Active Proposals - with priority indicator */}
              <div className="p-3 rounded-lg bg-muted/30 hover:bg-muted/40 transition-all cursor-pointer">
                <p className="text-xs text-muted-foreground mb-1">Active Proposals</p>
                <p className="text-xl font-bold text-foreground">{analyticsData.summary.activeProposals}</p>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-xs text-muted-foreground">{analyticsData.summary.pendingApprovals} pending</span>
                  {analyticsData.summary.pendingApprovals > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Workflow Insights */}
        <div>
          <Card className="p-4 border-l-4 border-l-slate-500">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900/50">
                <BarChart3 className="h-4 w-4 text-slate-600 dark:text-slate-400" />
              </div>
              <h3 className="text-sm font-semibold text-foreground">Workflow Insights</h3>
            </div>
            
            <div className="grid gap-3 grid-cols-1 md:grid-cols-4">
              {/* AOP */}
              <Card className="p-4 hover:shadow-md transition-all cursor-pointer" onClick={() => router.push(`${prefix}/finance/capex/aop`)}>
                <div className="flex items-center justify-between mb-2">
                  <DollarSign className="h-4 w-4" style={{ color: colors.hex }} />
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <h4 className="text-sm font-semibold mb-1">AOP Upload</h4>
                <p className="text-2xl font-bold text-foreground mb-1">₹150Cr</p>
                <p className="text-xs text-muted-foreground">Annual budget</p>
              </Card>

              {/* Projects */}
              <Card className="p-4 hover:shadow-md transition-all cursor-pointer" onClick={() => router.push(`${prefix}/finance/capex/projects`)}>
                <div className="flex items-center justify-between mb-2">
                  <FolderKanban className="h-4 w-4" style={{ color: colors.hex }} />
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <h4 className="text-sm font-semibold mb-1">Projects</h4>
                <p className="text-2xl font-bold text-foreground mb-1">24</p>
                <p className="text-xs text-muted-foreground">Active projects</p>
              </Card>

              {/* Proposals */}
              <Card className="p-4 hover:shadow-md transition-all cursor-pointer" onClick={() => router.push(`${prefix}/finance/capex/proposals`)}>
                <div className="flex items-center justify-between mb-2">
                  <FileText className="h-4 w-4" style={{ color: colors.hex }} />
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <h4 className="text-sm font-semibold mb-1">Proposals</h4>
                <p className="text-2xl font-bold text-foreground mb-1">{analyticsData.summary.activeProposals}</p>
                <p className="text-xs text-muted-foreground">In pipeline</p>
              </Card>

              {/* Approvals */}
              <Card className="p-4 hover:shadow-md transition-all cursor-pointer" onClick={() => router.push(`${prefix}/finance/capex/approvals`)}>
                <div className="flex items-center justify-between mb-2">
                  <CheckCircle className="h-4 w-4" style={{ color: colors.hex }} />
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <h4 className="text-sm font-semibold mb-1">Approvals</h4>
                <p className="text-2xl font-bold text-foreground mb-1">{analyticsData.summary.pendingApprovals}</p>
                <p className="text-xs text-muted-foreground">Awaiting review</p>
              </Card>
            </div>
          </Card>
        </div>

        {/* AI Recommendations */}
        <Card className="p-4 bg-gradient-to-br from-purple-50/50 to-blue-50/50 dark:from-purple-950/20 dark:to-blue-950/20 border-l-4 border-l-purple-500">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/50">
              <Lightbulb className="h-4 w-4 text-purple-600" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">AI Recommendations</h3>
          </div>
          <div className="grid gap-3 grid-cols-1 md:grid-cols-3">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-background/80 hover:bg-background transition-colors cursor-pointer">
              <div className="p-1.5 rounded bg-emerald-100 dark:bg-emerald-900/50">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground">Review {analyticsData.summary.pendingApprovals} pending approvals</p>
                <p className="text-xs text-muted-foreground mt-0.5">Time-sensitive decisions required</p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            
            <div className="flex items-start gap-3 p-3 rounded-lg bg-background/80 hover:bg-background transition-colors cursor-pointer">
              <div className="p-1.5 rounded bg-blue-100 dark:bg-blue-900/50">
                <FileText className="h-3.5 w-3.5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground">Upload Q4 budget forecast</p>
                <p className="text-xs text-muted-foreground mt-0.5">AOP update recommended</p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            
            <div className="flex items-start gap-3 p-3 rounded-lg bg-background/80 hover:bg-background transition-colors cursor-pointer">
              <div className="p-1.5 rounded bg-amber-100 dark:bg-amber-900/50">
                <TrendingUp className="h-3.5 w-3.5 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground">Optimize high-ROI projects</p>
                <p className="text-xs text-muted-foreground mt-0.5">3 opportunities identified</p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </div>
        </Card>

      </div>
    </IQPanelView>
  );
};

export default function CapExIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'capex-insights',
      mainComponent: <CapExInsightsView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}

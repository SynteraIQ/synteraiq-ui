'use client';

import { IQPanel, IQPanelView, IQPanelViewType, Card, getPlaybookColors, PlaybookSubNav } from '@synteraiq/design-system';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { Upload, MessageCircle, Search, BarChart3, ArrowUpRight, Lightbulb, TrendingUp } from 'lucide-react';

const KnowledgeInsightsView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/account/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('knowledge');

  // Mock analytics data
  const analyticsData = {
    summary: {
      totalDocuments: 156,
      aiQueries: 342,
      avgResponseTime: '1.8s',
      knowledgeScore: 92,
    }
  };

  return (
    <IQPanelView
      quickActions={[
        {
          id: 'upload-docs',
          label: 'Upload Documents',
          description: 'Add to knowledge base',
          href: `${prefix}/knowledge/upload`
        },
        {
          id: 'ask-knowledge',
          label: 'Ask Knowledge',
          description: 'Query your knowledge base',
          href: `${prefix}/knowledge/ask`
        },
        {
          id: 'search-docs',
          label: 'Search Documents',
          description: 'Find specific information',
          href: `${prefix}/knowledge/search`
        },
        {
          id: 'view-library',
          label: 'View Library',
          description: 'Browse all documents',
          href: `${prefix}/knowledge/library`
        }
      ]}
    >
      {/* Playbook Sub-Navigation */}
      <PlaybookSubNav
        playbook={{
          name: 'AI Governed Knowledge',
          slug: 'knowledge',
          color: colors.hex
        }}
        tabs={[
          { id: 'insights', label: 'AI Insights', route: '', description: 'Analytics dashboard' },
          { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload & manage documents' },
          { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask questions' },
        ]}
        baseHref={prefix + '/knowledge'}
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
              {/* Total Documents - with trend */}
              <div className="p-3 rounded-lg bg-muted/30 hover:bg-muted/40 transition-all cursor-pointer">
                <p className="text-xs text-muted-foreground mb-1">Total Documents</p>
                <p className="text-xl font-bold text-foreground">{analyticsData.summary.totalDocuments}</p>
                <div className="flex items-center gap-1 mt-1">
                  <div className="flex items-center text-xs font-medium text-emerald-600">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    +42% this month
                  </div>
                </div>
              </div>
              
              {/* AI Queries - with activity indicator */}
              <div className="p-3 rounded-lg bg-muted/30 hover:bg-muted/40 transition-all cursor-pointer group">
                <p className="text-xs text-muted-foreground mb-1">AI Queries</p>
                <p className="text-xl font-bold text-foreground">{analyticsData.summary.aiQueries}</p>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-xs text-muted-foreground">This month</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 group-hover:animate-pulse" />
                </div>
              </div>
              
              {/* Avg Response - with status badge */}
              <div className="p-3 rounded-lg bg-muted/30 hover:bg-muted/40 transition-all cursor-pointer">
                <p className="text-xs text-muted-foreground mb-1">Avg Response</p>
                <p className="text-xl font-bold text-foreground">{analyticsData.summary.avgResponseTime}</p>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ 
                    backgroundColor: `${colors.hex}15`, 
                    color: colors.hex 
                  }}>
                    Lightning fast
                  </span>
                </div>
              </div>
              
              {/* Knowledge Score - with progress ring */}
              <div className="p-3 rounded-lg bg-muted/30 hover:bg-muted/40 transition-all cursor-pointer group">
                <p className="text-xs text-muted-foreground mb-1">Knowledge Score</p>
                <p className="text-xl font-bold text-foreground">{analyticsData.summary.knowledgeScore}%</p>
                <div className="mt-2">
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div 
                      className="h-1.5 rounded-full transition-all duration-500 group-hover:opacity-80" 
                      style={{ 
                        width: `${analyticsData.summary.knowledgeScore}%`,
                        backgroundColor: colors.hex 
                      }}
                    />
                  </div>
                </div>
              </div>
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
              <div className="p-1.5 rounded bg-blue-100 dark:bg-blue-900/50">
                <Upload className="h-3.5 w-3.5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground">Upload Q4 policy updates</p>
                <p className="text-xs text-muted-foreground mt-0.5">Keep knowledge base current</p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            
            <div className="flex items-start gap-3 p-3 rounded-lg bg-background/80 hover:bg-background transition-colors cursor-pointer">
              <div className="p-1.5 rounded bg-emerald-100 dark:bg-emerald-900/50">
                <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground">Review top queries</p>
                <p className="text-xs text-muted-foreground mt-0.5">Identify content gaps</p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            
            <div className="flex items-start gap-3 p-3 rounded-lg bg-background/80 hover:bg-background transition-colors cursor-pointer">
              <div className="p-1.5 rounded bg-amber-100 dark:bg-amber-900/50">
                <Search className="h-3.5 w-3.5 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground">Organize document tags</p>
                <p className="text-xs text-muted-foreground mt-0.5">Improve searchability</p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </div>
        </Card>

      </div>
    </IQPanelView>
  );
};

export default function KnowledgePage() {
  const views: IQPanelViewType[] = [
    {
      id: 'knowledge-insights',
      mainComponent: <KnowledgeInsightsView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}

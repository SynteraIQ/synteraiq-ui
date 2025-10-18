'use client';

import { use, useState } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelView, IQPanelViewType, Card, getPlaybookColors, PlaybookSubNav } from '@synteraiq/design-system';
import { Search, Filter, Clock, TrendingUp, FileText, Hash, Sparkles } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';

interface SearchIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

const KnowledgeSearchView = ({ slug }: { slug: string }) => {
  const router = useRouter();
  const pathname = usePathname();
  const prefix = `/${slug}`;
  const colors = getPlaybookColors('knowledge');
  const [searchQuery, setSearchQuery] = useState('');

  const recentSearches = [
    { query: 'Q3 financial reports', time: '2 hours ago', results: 24 },
    { query: 'Employee onboarding process', time: '5 hours ago', results: 18 },
    { query: 'Product roadmap 2024', time: '1 day ago', results: 12 },
    { query: 'Marketing campaign analytics', time: '2 days ago', results: 35 }
  ];

  const trendingTopics = [
    { topic: 'Budget Planning', count: 156 },
    { topic: 'AI Integration', count: 142 },
    { topic: 'Customer Feedback', count: 98 },
    { topic: 'Security Protocols', count: 87 }
  ];

  return (
    <IQPanelView
      inputPlaceholder="Ask about anything in your knowledge base..."
      quickActions={[
        {
          id: 'view-library',
          label: 'View Library',
          description: 'Browse all documents',
          href: `${prefix}/knowledge/library`
        },
        {
          id: 'upload-document',
          label: 'Upload Document',
          description: 'Add new documents',
          href: `${prefix}/knowledge/upload`
        },
        {
          id: 'ask-questions',
          label: 'Ask Questions',
          description: 'Query the knowledge base',
          href: `${prefix}/knowledge/ask`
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
          { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload documents' },
          { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask questions' },
        ]}
        baseHref={prefix + '/knowledge'}
        currentPath={pathname}
        onNavigate={(path) => router.push(path)}
        onBack={() => router.push(`/${slug}/account`)}
      />

      <div className="px-4 py-3 space-y-4 max-w-7xl mx-auto">
        
        {/* Search Header */}
        <Card className="p-6 border-l-4" style={{ borderLeftColor: colors.hex }}>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.hex}15` }}>
              <Search className="h-5 w-5" style={{ color: colors.hex }} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Advanced Search</h3>
              <p className="text-sm text-muted-foreground">Intelligent search across your knowledge base</p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search documents, data, and insights..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <button className="px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-muted transition-colors flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </button>
            <button className="px-6 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
              Search
            </button>
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 mt-4">
            <Sparkles className="h-4 w-4 text-blue-600 flex-shrink-0" />
            <p className="text-xs text-blue-900 dark:text-blue-100">
              AI-powered semantic search understands context and meaning, not just keywords
            </p>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Recent Searches */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-4 w-4" style={{ color: colors.hex }} />
              <h4 className="text-sm font-semibold text-foreground">Recent Searches</h4>
            </div>
            <div className="space-y-2">
              {recentSearches.map((search, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => setSearchQuery(search.query)}
                >
                  <div className="flex-1">
                    <p className="text-xs font-medium text-foreground">{search.query}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{search.time}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <FileText className="h-3 w-3" />
                    {search.results}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Trending Topics */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-4 w-4" style={{ color: colors.hex }} />
              <h4 className="text-sm font-semibold text-foreground">Trending Topics</h4>
            </div>
            <div className="space-y-2">
              {trendingTopics.map((topic, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => setSearchQuery(topic.topic)}
                >
                  <div className="flex items-center gap-2">
                    <Hash className="h-3 w-3 text-muted-foreground" />
                    <p className="text-xs font-medium text-foreground">{topic.topic}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{topic.count} searches</span>
                </div>
              ))}
            </div>
          </Card>

        </div>

        {/* Search Stats */}
        <div className="grid gap-4 grid-cols-1 md:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Searches Today</p>
            <p className="text-2xl font-bold text-foreground">1,842</p>
          </Card>
          
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Response Time</p>
            <p className="text-2xl font-bold text-foreground">0.8s</p>
          </Card>
          
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Documents Indexed</p>
            <p className="text-2xl font-bold text-foreground">12.5K</p>
          </Card>
          
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Accuracy</p>
            <p className="text-2xl font-bold text-foreground">96.2%</p>
          </Card>
        </div>

      </div>
    </IQPanelView>
  );
};

export default function SearchIQPage({ params }: SearchIQPageProps) {
  const { slug } = use(params);

  const views: IQPanelViewType[] = [
    {
      id: 'knowledge-search',
      mainComponent: <KnowledgeSearchView slug={slug} />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
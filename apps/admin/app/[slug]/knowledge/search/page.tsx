'use client';

import { use } from 'react';
import { Card, HeaderV2, Input, Button } from '@synteraiq/design-system';
import { Search, Filter, Clock, TrendingUp, FileText, Hash } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

interface SearchIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function SearchIQPage({ params }: SearchIQPageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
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
    <div className="h-full flex flex-col bg-background">
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
      />

      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-2">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Search className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold text-foreground">SearchIQ</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Intelligent search across your knowledge base
          </p>
        </div>

        {/* Search Bar */}
        <Card className="p-4">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search documents, data, and insights..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-10"
              />
            </div>
            <Button variant="outline" size="sm" className="h-10">
              <Filter className="h-4 w-4 mr-1" />
              Filters
            </Button>
            <Button size="sm" className="h-10">
              Search
            </Button>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Recent Searches */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Recent Searches</h2>
            </div>
            <div className="space-y-2">
              {recentSearches.map((search, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 hover:bg-muted/50 rounded cursor-pointer transition-colors"
                  onClick={() => setSearchQuery(search.query)}
                >
                  <div className="flex-1">
                    <p className="text-xs font-medium">{search.query}</p>
                    <p className="text-xs text-muted-foreground">{search.time}</p>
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
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Trending Topics</h2>
            </div>
            <div className="space-y-2">
              {trendingTopics.map((topic, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 hover:bg-muted/50 rounded cursor-pointer transition-colors"
                  onClick={() => setSearchQuery(topic.topic)}
                >
                  <div className="flex items-center gap-2">
                    <Hash className="h-3 w-3 text-muted-foreground" />
                    <p className="text-xs font-medium">{topic.topic}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{topic.count} searches</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Search Stats */}
        <Card className="p-4">
          <div className="grid grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Total Searches Today</p>
              <p className="text-lg font-semibold">1,842</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Avg Response Time</p>
              <p className="text-lg font-semibold">0.8s</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Documents Indexed</p>
              <p className="text-lg font-semibold">12.5K</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Search Accuracy</p>
              <p className="text-lg font-semibold">96.2%</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
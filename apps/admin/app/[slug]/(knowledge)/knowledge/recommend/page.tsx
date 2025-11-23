'use client';

import { use } from 'react';
import { Card, HeaderV2, Button, Badge } from '@synteraiq/design-system';
import { Lightbulb, BookOpen, TrendingUp, Users, Clock, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/features/platform/common/hooks/useSmartNavigation';

interface RecommendIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function RecommendIQPage({ params }: RecommendIQPageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  const recommendations = [
    {
      id: 1,
      title: 'Q4 Financial Planning Guide',
      description: 'Based on your recent searches about budget planning',
      category: 'Finance',
      relevance: 95,
      icon: '📊'
    },
    {
      id: 2,
      title: 'Employee Onboarding Best Practices',
      description: 'Related to your HR documentation queries',
      category: 'HR',
      relevance: 87,
      icon: '👥'
    },
    {
      id: 3,
      title: 'AI Integration Roadmap',
      description: 'Follows up on your technology strategy research',
      category: 'Technology',
      relevance: 82,
      icon: '🤖'
    },
    {
      id: 4,
      title: 'Customer Success Metrics',
      description: 'Complements your customer feedback analysis',
      category: 'Business',
      relevance: 78,
      icon: '📈'
    }
  ];

  const trendingTopics = [
    { topic: 'Digital Transformation', users: 234, growth: '+45%' },
    { topic: 'ESG Compliance', users: 189, growth: '+32%' },
    { topic: 'Remote Work Policies', users: 156, growth: '+28%' },
    { topic: 'Cybersecurity Updates', users: 142, growth: '+15%' }
  ];

  const userInsights = [
    { metric: 'Documents Viewed', value: '234', period: 'This Month' },
    { metric: 'Topics Explored', value: '18', period: 'This Week' },
    { metric: 'Time Saved', value: '12.5 hrs', period: 'This Month' },
    { metric: 'Insights Generated', value: '47', period: 'This Week' }
  ];

  const getRelevanceBadge = (relevance: number) => {
    if (relevance >= 90) return { color: 'bg-green-100 text-green-700', label: 'High' };
    if (relevance >= 70) return { color: 'bg-yellow-100 text-yellow-700', label: 'Medium' };
    return { color: 'bg-gray-100 text-gray-700', label: 'Low' };
  };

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
            <Lightbulb className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold text-foreground">RecommendIQ</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Personalized content recommendations based on your interests
          </p>
        </div>

        {/* User Insights */}
        <div className="grid grid-cols-4 gap-3">
          {userInsights.map((insight) => (
            <Card key={insight.metric} className="p-3">
              <p className="text-xs text-muted-foreground mb-1">{insight.metric}</p>
              <p className="text-lg font-semibold">{insight.value}</p>
              <p className="text-xs text-muted-foreground">{insight.period}</p>
            </Card>
          ))}
        </div>

        {/* Recommended Content */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Recommended for You</h2>
            </div>
            <Button size="sm" variant="outline">
              View All
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recommendations.map((rec) => {
              const relevanceBadge = getRelevanceBadge(rec.relevance);
              return (
                <div
                  key={rec.id}
                  className="p-3 border rounded hover:shadow-md transition-all cursor-pointer"
                  onClick={() => console.log('View recommendation:', rec.id)}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{rec.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="text-sm font-medium">{rec.title}</h3>
                        <Badge variant="default" className={relevanceBadge.color}>
                          {rec.relevance}% match
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {rec.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-primary">{rec.category}</span>
                        <ArrowRight className="h-3 w-3 text-muted-foreground" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          {/* Trending Topics */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Trending in Your Organization</h2>
            </div>
            <div className="space-y-2">
              {trendingTopics.map((topic, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 hover:bg-muted/50 rounded cursor-pointer transition-colors"
                >
                  <div>
                    <p className="text-xs font-medium">{topic.topic}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Users className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{topic.users} users</span>
                    </div>
                  </div>
                  <span className="text-xs text-green-600 font-medium">{topic.growth}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Learning Path */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Your Learning Path</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-xs font-semibold">1</span>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium">Complete: Financial Basics</p>
                  <div className="h-1 bg-green-500 rounded-full mt-1" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-xs font-semibold">2</span>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium">In Progress: Advanced Analytics</p>
                  <div className="h-1 bg-muted rounded-full mt-1 overflow-hidden">
                    <div className="h-full bg-yellow-500" style={{ width: '60%' }} />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-xs font-semibold">3</span>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium text-muted-foreground">Next: AI Strategy</p>
                  <div className="h-1 bg-muted rounded-full mt-1" />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
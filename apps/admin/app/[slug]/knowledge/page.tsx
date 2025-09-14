'use client';

import { use } from 'react';
import { Card, HeaderV2, Badge } from '@synteraiq/design-system';
import { Brain, Search, MessageSquare, Shield, Lightbulb, BookOpen, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

interface KnowledgePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function KnowledgePage({ params }: KnowledgePageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  const iqModules = [
    {
      id: 'train-iq',
      title: 'TrainIQ',
      description: 'Upload and train AI on documents',
      icon: Brain,
      status: 'active',
      stats: { documents: '1.2K', accuracy: '94%' },
      route: `/${slug}/knowledge/train`
    },
    {
      id: 'ask-iq',
      title: 'AskIQ',
      description: 'Interactive Q&A with documents',
      icon: MessageSquare,
      status: 'active',
      stats: { questions: '2.3K', satisfaction: '92%' },
      route: `/${slug}/knowledge/ask`
    },
    {
      id: 'search-iq',
      title: 'SearchIQ',
      description: 'Intelligent search across knowledge base',
      icon: Search,
      status: 'development',
      stats: { searches: '1.8K/day', speed: '0.8s' },
      route: `/${slug}/knowledge/search`
    },
    {
      id: 'feedback-iq',
      title: 'FeedbackIQ',
      description: 'Collect and analyze user feedback',
      icon: BookOpen,
      status: 'development',
      stats: { feedback: '341', rating: '4.3/5' },
      route: `/${slug}/knowledge/feedback`
    },
    {
      id: 'assure-iq',
      title: 'AssureIQ',
      description: 'Quality assurance for AI responses',
      icon: Shield,
      status: 'development',
      stats: { accuracy: '94.5%', rules: '4 active' },
      route: `/${slug}/knowledge/assure`
    },
    {
      id: 'recommend-iq',
      title: 'RecommendIQ',
      description: 'Personalized content recommendations',
      icon: Lightbulb,
      status: 'development',
      stats: { recommendations: '47', relevance: '87%' },
      route: `/${slug}/knowledge/recommend`
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-700">Active</Badge>;
      case 'development':
        return <Badge variant="default" className="bg-yellow-100 text-yellow-700">In Development</Badge>;
      default:
        return <Badge variant="default" className="bg-gray-100 text-gray-700">Coming Soon</Badge>;
    }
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
            <Brain className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold text-foreground">KnowledgeIQ</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Intelligent knowledge management and AI-powered insights
          </p>
        </div>


        {/* IQ Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {iqModules.map((module) => {
            const Icon = module.icon;
            
            return (
              <Card
                key={module.id}
                className={`p-4 hover:shadow-md transition-all cursor-pointer ${
                  module.status !== 'active' ? 'opacity-80' : ''
                }`}
                onClick={() => router.push(module.route)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-primary/10 rounded">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <h3 className="text-sm font-semibold">{module.title}</h3>
                  </div>
                  {getStatusBadge(module.status)}
                </div>
                
                <p className="text-xs text-muted-foreground mb-3">
                  {module.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex gap-3 text-xs">
                    {Object.entries(module.stats).map(([key, value]) => (
                      <div key={key}>
                        <span className="text-muted-foreground capitalize">{key}: </span>
                        <span className="font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </Card>
            );
          })}
        </div>

        {/* Overall Stats */}
        <Card className="p-4">
          <h2 className="text-sm font-semibold mb-3">Knowledge Base Overview</h2>
          <div className="grid grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Total Documents</p>
              <p className="text-lg font-semibold">12,534</p>
              <p className="text-xs text-green-600">+234 this week</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Active Users</p>
              <p className="text-lg font-semibold">1,892</p>
              <p className="text-xs text-green-600">+15% growth</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">AI Interactions</p>
              <p className="text-lg font-semibold">45.2K</p>
              <p className="text-xs text-green-600">+8.3K this month</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Satisfaction Score</p>
              <p className="text-lg font-semibold">94.3%</p>
              <p className="text-xs text-green-600">+2.1% improvement</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
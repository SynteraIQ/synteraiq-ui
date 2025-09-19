'use client';

import { use } from 'react';
import { HeaderV2 } from '@synteraiq/design-system';
import { Brain, Search, MessageSquare, Shield, Lightbulb, BookOpen } from 'lucide-react';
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
      id: 'train',
      title: 'Train',
      description: 'Upload and train AI on documents',
      icon: Brain,
      status: 'active',
      stats: { documents: '1.2K', accuracy: '94%' },
      route: `/${slug}/knowledge/train`
    },
    {
      id: 'ask',
      title: 'Ask',
      description: 'Interactive Q&A with documents',
      icon: MessageSquare,
      status: 'active',
      stats: { questions: '2.3K', satisfaction: '92%' },
      route: `/${slug}/knowledge/ask`
    },
    {
      id: 'search',
      title: 'Search',
      description: 'Intelligent search across knowledge base',
      icon: Search,
      status: 'development',
      stats: { searches: '1.8K/day', speed: '0.8s' },
      route: `/${slug}/knowledge/search`
    },
    {
      id: 'feedback',
      title: 'Feedback',
      description: 'Collect and analyze user feedback',
      icon: BookOpen,
      status: 'development',
      stats: { feedback: '341', rating: '4.3/5' },
      route: `/${slug}/knowledge/feedback`
    },
    {
      id: 'assure',
      title: 'Assure',
      description: 'Quality assurance for AI responses',
      icon: Shield,
      status: 'development',
      stats: { accuracy: '94.5%', rules: '4 active' },
      route: `/${slug}/knowledge/assure`
    },
    {
      id: 'recommend',
      title: 'Recommend',
      description: 'Personalized content recommendations',
      icon: Lightbulb,
      status: 'development',
      stats: { recommendations: '47', relevance: '87%' },
      route: `/${slug}/knowledge/recommend`
    }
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
        {/* Hero Section - Compact */}
        <div className="text-center py-1">
          <div className="inline-flex items-center gap-1.5 mb-0.5">
            <div className="p-1 bg-gradient-to-br from-primary/20 to-primary/10 rounded-md">
              <Brain className="h-3.5 w-3.5 text-primary" />
            </div>
            <h1 className="text-base font-semibold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              KnowledgeIQ Pipeline
            </h1>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Ingest → Review → Validate → Publish → Feedback → Assure → Recommend
          </p>
        </div>


        {/* Pipeline Modules */}
        <div>
          <h3 className="text-[11px] font-medium text-muted-foreground mb-1.5">PIPELINE MODULES</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {iqModules.map((module) => {
              const Icon = module.icon;
              const isActive = module.status === 'active';

              return (
                <div
                  key={module.id}
                  className={`border rounded-lg px-4 py-3 h-full transition-all cursor-pointer ${
                    !isActive
                      ? 'opacity-40 bg-muted/10 border-muted'
                      : 'hover:shadow-sm hover:border-primary/40 hover:bg-primary/[0.02] border-border'
                  }`}
                  onClick={() => isActive && router.push(module.route)}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-medium text-foreground truncate">{module.title}</h3>
                        {isActive && (
                          <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate">{module.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
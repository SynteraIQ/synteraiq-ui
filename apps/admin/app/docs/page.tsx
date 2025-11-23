'use client';

import { HeaderV2, Card } from '@synteraiq/design-system';
import { Upload, MessageSquare, FileText, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/features/platform/common/hooks/useSmartNavigation';

export default function DocsPage() {
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  const docsModules = [
    {
      id: 'ingest',
      title: 'IngestIQ',
      description: 'Upload and process documents to build your knowledge base',
      icon: <Upload className="h-5 w-5 text-primary" />,
      href: '/docs/ingest',
      features: ['Upload documents', 'Process & index content', 'Manage documents', 'Track processing status']
    },
    {
      id: 'ask',
      title: 'AskIQ',
      description: 'Ask questions and get instant answers from your documents',
      icon: <MessageSquare className="h-5 w-5 text-primary" />,
      href: '/docs/ask',
      features: ['Browse documents', 'Ask questions', 'Get AI-powered answers', 'View document details']
    }
  ];

  const handleModuleClick = (href: string) => {
    router.push(href);
  };

  return (
    <div className="min-h-screen bg-background">
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
      />

      <div className="px-4 py-1 space-y-3 max-w-5xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <FileText className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold text-foreground">
              Document Intelligence Hub
            </h1>
          </div>
          <p className="text-xs text-muted-foreground max-w-2xl mx-auto">
            Transform your documents into actionable insights with AI-powered processing and intelligent Q&A
          </p>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docsModules.map((module) => (
            <Card
              key={module.id}
              className="p-5 hover:shadow-lg transition-all cursor-pointer group hover:scale-[1.02]"
              onClick={() => handleModuleClick(module.href)}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                  <div className="h-5 w-5">
                    {module.icon}
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-foreground mb-1">{module.title}</h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    {module.description}
                  </p>
                  <div className="space-y-1">
                    {module.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-1 h-1 bg-primary rounded-full" />
                        <span className="text-xs text-muted-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end">
                <span className="text-xs text-primary group-hover:translate-x-1 transition-transform">
                  Get Started →
                </span>
              </div>
            </Card>
          ))}
        </div>

        {/* Info Section */}
        <Card className="p-4 bg-muted/30 border-dashed">
          <div className="flex items-start gap-3">
            <Search className="h-4 w-4 text-muted-foreground mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-medium text-foreground mb-1">Quick Tip</h4>
              <p className="text-xs text-muted-foreground">
                Use <span className="font-semibold">IngestIQ</span> to upload and process new documents. 
                Once processed, use <span className="font-semibold">AskIQ</span> to explore and ask questions about your document collection.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
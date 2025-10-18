'use client';

import { IQPanel, IQPanelView, IQPanelViewType } from '@synteraiq/design-system';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { FileText, MessageCircle, BarChart3, MapPin } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

const FieldIQView = () => {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/account/workspaces/${workspaceSlug}` : `/${slug}`;
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  const fieldModules = [
    {
      id: 'documents',
      title: 'Documents',
      description: 'Access field engineering documents, procedures, and templates',
      icon: FileText,
      href: `${prefix}/engineering/field/documents`
    },
    {
      id: 'ask',
      title: 'Ask',
      description: 'Get instant answers about field procedures, safety, and best practices',
      icon: MessageCircle,
      href: `${prefix}/engineering/field/ask`
    },
    {
      id: 'analytics',
      title: 'AI Insights',
      description: 'Field operations analytics and performance insights',
      icon: BarChart3,
      href: `${prefix}/engineering/field/analytics`
    }
  ];

  const handleModuleClick = (href: string) => {
    router.push(href);
  };

  return (
    <IQPanelView
      inputPlaceholder="Ask about field operations, procedures, or safety guidelines..."
      quickActions={[
        {
          id: 'ask-question',
          label: 'Ask Field Question',
          description: 'Get answers about procedures and safety',
          href: `${prefix}/engineering/field/ask`
        },
        {
          id: 'view-insights',
          label: 'View AI Insights',
          description: 'Field operations analytics',
          href: `${prefix}/engineering/field/analytics`
        }
      ]}
    >
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext={true}
      />

      <div className="px-4 py-4 space-y-6 max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center py-6">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="p-3 bg-gradient-to-br from-amber-500/20 to-amber-500/10 rounded-xl">
              <MapPin className="h-8 w-8 text-amber-600" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-amber-500 bg-clip-text text-transparent">
              AI Field Engineer
            </h1>
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
            AI-powered guidance and support for field operations
          </p>
        </div>

        {/* Field Modules */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Field Operations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {fieldModules.map((module) => {
              const Icon = module.icon;
              return (
                <div
                  key={module.id}
                  className="group border border-l-4 border-l-amber-500 rounded-lg p-5 transition-all cursor-pointer hover:shadow-lg hover:scale-[1.02] duration-200"
                  onClick={() => handleModuleClick(module.href)}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 group-hover:bg-amber-100 dark:group-hover:bg-amber-900/50 transition-colors">
                      <Icon className="w-6 h-6 text-amber-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-foreground mb-1">{module.title}</h3>
                      <p className="text-sm text-muted-foreground">{module.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </IQPanelView>
  );
};

export default function FieldIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'field-overview',
      mainComponent: <FieldIQView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}


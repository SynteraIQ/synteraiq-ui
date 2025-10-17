'use client';

import { IQPanel, IQPanelView, IQPanelViewType } from '@synteraiq/design-system';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { FileText, MessageCircle, BarChart3 } from 'lucide-react';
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
          id: 'search-docs',
          label: '🔍 Search Documents',
          href: `${prefix}/engineering/field/documents`
        },
        {
          id: 'ask-question',
          label: '💬 Ask Field Question',
          href: `${prefix}/engineering/field/ask`
        },
        {
          id: 'view-insights',
          label: '📊 View Insights',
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

      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Hero Section - Compact */}
        <div className="text-center py-1">
          <div className="inline-flex items-center gap-1.5 mb-0.5">
            <div className="p-1 bg-gradient-to-br from-amber-500/20 to-amber-500/10 rounded-md">
              <MessageCircle className="h-3.5 w-3.5 text-amber-600" />
            </div>
            <h1 className="text-base font-semibold bg-gradient-to-r from-amber-600 to-amber-500 bg-clip-text text-transparent">
              AI Field Engineer
            </h1>
          </div>
          <p className="text-[10px] text-muted-foreground">
            AI-powered guidance for field operations
          </p>
        </div>

        {/* Field Modules */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {fieldModules.map((module) => {
              const Icon = module.icon;
              return (
                <div
                  key={module.id}
                  className="border rounded-lg px-4 py-3 h-full transition-all cursor-pointer hover:shadow-sm hover:border-amber-500/40 hover:bg-amber-500/[0.02] border-border"
                  onClick={() => handleModuleClick(module.href)}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-amber-600" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-medium text-foreground truncate">{module.title}</h3>
                        <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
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


/**
 * Feature Flags Management View
 * 
 * Main view component for managing feature flags
 */

'use client';

import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { 
  Search, 
  RefreshCw, 
  AlertCircle, 
  Zap, 
  Bell, 
  Brain, 
  Workflow, 
  Shield, 
  Settings,
  Info,
} from 'lucide-react';
import { 
  Badge, 
  Button, 
  Input,
  Skeleton,
  Alert,
  AlertDescription,
  AlertTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@synteraiq/design-system';

import {
  useFetchAllFeatureFlags,
  useFetchFeatureFlagsConfig,
  useFetchFeatureFlagAuditLog,
  useUpdateFeatureFlag,
  useInvalidateFeatureFlagsCache,
} from '@/src/features/admin/api/use-feature-flags';

import { FeatureFlagCard } from '@/src/features/admin/ui/FeatureFlagCard';
import { FeatureFlagAuditLogComponent } from '@/src/features/admin/ui/FeatureFlagAuditLog';

import type { FeatureFlagWithMeta, FeatureFlagCategory } from '@/src/features/admin/model/feature-flags-types';

// Flag metadata and descriptions
const FLAG_DESCRIPTIONS: Record<string, { category: FeatureFlagCategory; description: string }> = {
  enable_email_notifications: {
    category: 'notifications',
    description: 'Send email notifications for OTP, welcome emails, and alerts',
  },
  enable_slack_notifications: {
    category: 'notifications',
    description: 'Send notifications via Slack webhooks',
  },
  enable_sms_notifications: {
    category: 'notifications',
    description: 'Send SMS notifications for important alerts',
  },
  enable_rag_query: {
    category: 'ai_features',
    description: 'Enable RAG-based AI query answering with vector search',
  },
  enable_ai_autofill: {
    category: 'ai_features',
    description: 'AI-powered document autofill and data extraction',
  },
  enable_ai_insights: {
    category: 'ai_features',
    description: 'Generate AI-powered insights and recommendations',
  },
  enable_vector_search: {
    category: 'ai_features',
    description: 'Vector similarity search for semantic queries',
  },
  enable_knowledge_iq: {
    category: 'iq_modules',
    description: 'KnowledgeIQ module for document management and search',
  },
  enable_capex_iq: {
    category: 'iq_modules',
    description: 'CapExIQ module for capital expenditure management',
  },
  enable_field_iq: {
    category: 'iq_modules',
    description: 'FieldIQ module for field operations',
  },
  enable_multi_level_approvals: {
    category: 'workflows',
    description: 'Multi-tier approval workflows with routing',
  },
  enable_auto_approvals: {
    category: 'workflows',
    description: 'Automatic approvals based on business rules',
  },
  enable_workflow_templates: {
    category: 'workflows',
    description: 'Pre-built workflow templates',
  },
  enable_two_factor_auth: {
    category: 'security',
    description: 'Two-factor authentication for enhanced security',
  },
  enable_sso_integration: {
    category: 'security',
    description: 'Single sign-on via Azure AD or other providers',
  },
  enable_audit_logging: {
    category: 'security',
    description: 'Comprehensive audit logging for compliance',
  },
  enable_api_access: {
    category: 'advanced',
    description: 'External API access for integrations',
  },
  enable_data_export: {
    category: 'advanced',
    description: 'Export data to various formats',
  },
  enable_custom_workflows: {
    category: 'advanced',
    description: 'Create custom workflow definitions',
  },
  enable_advanced_analytics: {
    category: 'advanced',
    description: 'Advanced analytics and reporting features',
  },
};

const CATEGORY_INFO = {
  notifications: { label: 'Notifications', icon: Bell, color: 'blue' },
  ai_features: { label: 'AI Features', icon: Brain, color: 'purple' },
  iq_modules: { label: 'IQ Modules', icon: Zap, color: 'green' },
  workflows: { label: 'Workflows', icon: Workflow, color: 'yellow' },
  security: { label: 'Security', icon: Shield, color: 'red' },
  advanced: { label: 'Advanced', icon: Settings, color: 'gray' },
};

export function FeatureFlagsManagementView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FeatureFlagCategory | 'all'>('all');

  // Fetch data
  const { data: allFlags, isLoading: isFlagsLoading, refetch: refetchFlags } = useFetchAllFeatureFlags();
  const { data: config, isLoading: isConfigLoading } = useFetchFeatureFlagsConfig();
  const { data: auditLogs, isLoading: isAuditLoading } = useFetchFeatureFlagAuditLog({ limit: 20 });

  // Mutations
  const updateFlag = useUpdateFeatureFlag();
  const invalidateCache = useInvalidateFeatureFlagsCache();

  // Transform flags with metadata
  const flagsWithMeta = useMemo<FeatureFlagWithMeta[]>(() => {
    if (!allFlags) return [];

    const transformed = Object.entries(allFlags).map(([name, enabled]) => {
      const meta = FLAG_DESCRIPTIONS[name] || {
        category: 'advanced' as FeatureFlagCategory,
        description: 'No description available',
      };

      return {
        name,
        enabled,
        category: meta.category,
        description: meta.description,
      };
    });
    
    console.log('[FeatureFlags] Transformed flags:', transformed.filter(f => f.name === 'enable_email_notifications'));
    return transformed;
  }, [allFlags]);

  // Filter flags
  const filteredFlags = useMemo(() => {
    return flagsWithMeta.filter((flag) => {
      const matchesSearch = !searchQuery || 
        flag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        flag.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = selectedCategory === 'all' || flag.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [flagsWithMeta, searchQuery, selectedCategory]);

  // Group flags by category
  const flagsByCategory = useMemo(() => {
    const grouped: Record<FeatureFlagCategory, FeatureFlagWithMeta[]> = {
      notifications: [],
      ai_features: [],
      iq_modules: [],
      workflows: [],
      security: [],
      advanced: [],
    };

    filteredFlags.forEach((flag) => {
      grouped[flag.category].push(flag);
    });

    return grouped;
  }, [filteredFlags]);

  // Count enabled flags
  const enabledCount = flagsWithMeta.filter((f) => f.enabled).length;
  const totalCount = flagsWithMeta.length;

  // Handle flag toggle
  const handleToggleFlag = async (flagName: string, enabled: boolean, reason?: string) => {
    try {
      await updateFlag.mutateAsync({
        flag_name: flagName,
        enabled,
        description: FLAG_DESCRIPTIONS[flagName]?.description,
        reason,
      });
      // Force refetch to ensure UI updates
      await refetchFlags();
    } catch (error) {
      throw error; // Let the card component handle the error
    }
  };

  // Handle cache invalidation
  const handleInvalidateCache = async () => {
    try {
      await invalidateCache.mutateAsync();
      await refetchFlags();
      toast.success('Cache invalidated and flags refreshed');
    } catch (error) {
      toast.error('Failed to invalidate cache');
    }
  };

  if (isFlagsLoading || isConfigLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Feature Flags</h1>
          <p className="text-muted-foreground mt-1">
            Manage system features and control what's enabled for users
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-sm">
            {enabledCount}/{totalCount} Enabled
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={handleInvalidateCache}
            disabled={invalidateCache.isPending}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${invalidateCache.isPending ? 'animate-spin' : ''}`} />
            Clear Cache
          </Button>
        </div>
      </div>

      {/* Info Alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>How It Works</AlertTitle>
        <AlertDescription>
          Changes take effect immediately but may take up to 5 minutes to propagate due to caching. 
          Click "Clear Cache" to force an immediate update.
        </AlertDescription>
      </Alert>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search feature flags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as any)}>
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="all">
            All ({filteredFlags.length})
          </TabsTrigger>
          {(Object.entries(CATEGORY_INFO) as [FeatureFlagCategory, typeof CATEGORY_INFO[keyof typeof CATEGORY_INFO]][]).map(([key, info]) => {
            const Icon = info.icon;
            return (
              <TabsTrigger key={key} value={key} className="flex items-center gap-1">
                <Icon className="h-3 w-3" />
                <span className="hidden lg:inline">{info.label}</span>
                <span className="lg:hidden">{info.label.substring(0, 3)}</span>
                <Badge variant="secondary" className="ml-1 text-xs">
                  {flagsByCategory[key].length}
                </Badge>
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="grid gap-6">
            {(Object.entries(CATEGORY_INFO) as [FeatureFlagCategory, typeof CATEGORY_INFO[keyof typeof CATEGORY_INFO]][])
              .filter(([key]) => flagsByCategory[key].length > 0)
              .map(([category, info]) => {
                const Icon = info.icon;
                return (
                  <div key={category}>
                    <div className="flex items-center gap-2 mb-4">
                      <Icon className="h-5 w-5" />
                      <h2 className="text-xl font-semibold">{info.label}</h2>
                      <Badge variant="outline">{flagsByCategory[category].length}</Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {flagsByCategory[category].map((flag) => (
                        <FeatureFlagCard
                          key={`${flag.name}-${flag.enabled}`}
                          flag={flag}
                          onToggle={handleToggleFlag}
                          isUpdating={updateFlag.isPending}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        </TabsContent>

        {(Object.keys(CATEGORY_INFO) as FeatureFlagCategory[]).map((category) => (
          <TabsContent key={category} value={category} className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {flagsByCategory[category].map((flag) => (
                <FeatureFlagCard
                  key={`${flag.name}-${flag.enabled}`}
                  flag={flag}
                  onToggle={handleToggleFlag}
                  isUpdating={updateFlag.isPending}
                />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Audit Log */}
      <div className="mt-8">
        <FeatureFlagAuditLogComponent logs={auditLogs || []} isLoading={isAuditLoading} />
      </div>
    </div>
  );
}


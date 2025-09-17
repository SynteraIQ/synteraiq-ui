'use client';

import {
  Button,
  Card,
  Badge,
  IQPanelView,
  HeaderV2,
  Input
} from '@synteraiq/design-system';
import {
  FileText,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  CheckCircle,
  Clock,
  AlertTriangle,
  Settings,
  Users
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';
import { useState } from 'react';
import { usePolicies } from '@/src/features/compliance/api/usePolicies';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

interface PolicyIQViewProps {
  userName: string;
  userRole: 'operator' | 'sme' | 'admin';
  accountSlug: string;
}

export const PolicyIQViewComponent = ({ userName, userRole, accountSlug }: PolicyIQViewProps) => {
  const router = useRouter();
  const slugContext = useSlug();
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch policies from API
  const { data: policiesData, isLoading, error } = usePolicies({
    search: searchTerm || undefined,
    limit: 50
  });

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };

  const quickActions = [
    {
      id: 'create-policy',
      label: 'Create Policy',
      onClick: () => router.push(buildPath('/account/compliance/policies/create'))
    },
    {
      id: 'policy-templates',
      label: 'Policy Templates',
      onClick: () => router.push(buildPath('/account/compliance/policies/templates'))
    },
    {
      id: 'policy-review',
      label: 'Pending Reviews',
      onClick: () => router.push(buildPath('/account/compliance/policies/review'))
    },
    {
      id: 'back-compliance',
      label: 'Back to ComplianceIQ',
      onClick: () => router.push(buildPath('/account/compliance'))
    }
  ];

  // Get policies from API
  const policies = policiesData?.policies || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Active</Badge>;
      case 'pending_review':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Pending Review</Badge>;
      case 'draft':
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Draft</Badge>;
      case 'archived':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Archived</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-3 w-3 text-green-600" />;
      case 'pending_review':
        return <Clock className="h-3 w-3 text-yellow-600" />;
      case 'draft':
        return <Edit className="h-3 w-3 text-gray-500" />;
      default:
        return null;
    }
  };

  // Filtering is now handled by the API search parameter
  const filteredPolicies = policies;

  // Policy actions - UI presentation only
  const policyActions = [
    {
      id: 'create',
      title: 'Create Policy',
      description: 'Draft new governance policies.',
      icon: <Plus className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/compliance/policies/create'))
    },
    {
      id: 'templates',
      title: 'Policy Templates',
      description: 'Pre-built policy templates.',
      icon: <FileText className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/compliance/policies/templates'))
    },
    {
      id: 'review',
      title: 'Review Queue',
      description: 'Policies pending review.',
      icon: <Eye className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/compliance/policies/review'))
    },
    {
      id: 'analytics',
      title: 'Policy Analytics',
      description: 'Compliance metrics and insights.',
      icon: <AlertTriangle className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/compliance/policies/analytics'))
    }
  ];

  const handlePolicyAction = (policyId: string, action: 'view' | 'edit' | 'review' | 'archive') => {
    const basePath = buildPath('/account/compliance/policies');
    switch (action) {
      case 'view':
        router.push(`${basePath}/view/${policyId}`);
        break;
      case 'edit':
        router.push(`${basePath}/edit/${policyId}`);
        break;
      case 'review':
        router.push(`${basePath}/review/${policyId}`);
        break;
      case 'archive':
        console.log(`Archive policy ${policyId}`);
        break;
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <IQPanelView
        inputPlaceholder="Loading policies..."
        quickActions={quickActions}
      >
        <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
          <div className="text-center mb-2">
            <HeaderV2
              title="PolicyIQ"
              subtitle="Loading policies..."
              compact={true}
            />
          </div>
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="p-4 animate-pulse">
                <div className="flex justify-between mb-2">
                  <div className="h-4 bg-muted rounded w-1/3"></div>
                  <div className="h-4 bg-muted rounded w-16"></div>
                </div>
                <div className="h-3 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </Card>
            ))}
          </div>
        </div>
      </IQPanelView>
    );
  }

  // Error state
  if (error) {
    return (
      <IQPanelView
        inputPlaceholder="Ask about policies, compliance, or governance procedures..."
        quickActions={quickActions}
      >
        <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
          <div className="text-center mb-2">
            <HeaderV2
              title="PolicyIQ"
              subtitle="Error loading policies"
              compact={true}
            />
          </div>
          <Card className="p-4 border-destructive">
            <p className="text-destructive text-sm">
              Failed to load policies. Please try again.
            </p>
          </Card>
        </div>
      </IQPanelView>
    );
  }

  return (
    <IQPanelView
      inputPlaceholder="Ask about policies, compliance, or governance procedures..."
      quickActions={quickActions}
    >
      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-2">
          <HeaderV2
            title="PolicyIQ"
            subtitle={`Policy management for ${accountSlug} • ${policies.length} policies total`}
            compact={true}
          />
        </div>

        {/* Policy Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {policyActions.map((action) => (
            <Card
              key={action.id}
              className="p-3 transition-all duration-200 hover:shadow-md cursor-pointer hover:scale-[1.02] border-border"
              onClick={action.action}
            >
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                  {action.icon}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{action.title}</h3>
                  <p className="text-xs text-muted-foreground">{action.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-2 top-2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search policies by title, category, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 h-8 text-sm"
            />
          </div>
          <Button variant="outline" size="sm" className="h-8 px-3">
            <Filter className="h-3 w-3 mr-1" />
            Filter
          </Button>
        </div>

        {/* Policies List */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground mb-2">
            Policies ({filteredPolicies.length})
          </h3>
          {filteredPolicies.map((policy) => (
            <Card key={policy.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <div className="p-2 rounded-md bg-primary/10 text-primary">
                    <FileText className="h-4 w-4" />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground">{policy.title}</h4>
                      {getStatusIcon(policy.status)}
                      {getStatusBadge(policy.status)}
                    </div>

                    <p className="text-xs text-muted-foreground mb-2">{policy.description}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-muted-foreground">
                      <div>
                        <span className="font-medium">Category:</span> {policy.category}
                      </div>
                      <div>
                        <span className="font-medium">Version:</span> {policy.version}
                      </div>
                      <div>
                        <span className="font-medium">Owner:</span> {policy.owner}
                      </div>
                      <div>
                        <span className="font-medium">Affected Users:</span> {policy.affectedUsers}
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                      <span>Last Reviewed: {new Date(policy.lastReviewed).toLocaleDateString()}</span>
                      <span>Next Review: {new Date(policy.nextReview).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {/* Policy Actions */}
                <div className="flex items-center space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => handlePolicyAction(policy.id, 'view')}
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    View
                  </Button>

                  {policy.canEdit && (
                    <>
                      {policy.status === 'pending_review' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => handlePolicyAction(policy.id, 'review')}
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Review
                        </Button>
                      )}

                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => handlePolicyAction(policy.id, 'edit')}
                      >
                        <Settings className="w-3 h-3 mr-1" />
                        Edit
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Stats Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Active Policies</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {policies.filter(p => p.status === 'active').length}
            </div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Pending Review</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {policies.filter(p => p.status === 'pending_review').length}
            </div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Draft Policies</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {policies.filter(p => p.status === 'draft').length}
            </div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Total Users</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {policies.reduce((sum, policy) => sum + policy.affectedUsers, 0)}
            </div>
          </Card>
        </div>

        {/* Access Notice */}
        {userRole === 'operator' && (
          <Card className="p-3 bg-blue-50 border-blue-200 mt-4">
            <div className="flex items-start space-x-2">
              <FileText className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-blue-800 font-medium">View Only Access</p>
                <p className="text-xs text-blue-700 mt-1">
                  You can view policies and procedures but cannot create, edit, or review them.
                  Contact an admin for policy management permissions.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </IQPanelView>
  );
};

export const PolicyIQView = exportWithPermissions(PolicyIQViewComponent, [PERMISSIONS.POLICIES.READ]);

'use client';

import { use } from 'react';
import { Card, HeaderV2, Button, Badge } from '@synteraiq/design-system';
import { Shield, CheckCircle, XCircle, AlertTriangle, Activity, TrendingUp } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/features/platform/common/hooks/useSmartNavigation';

interface AssureIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function AssureIQPage({ params }: AssureIQPageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  const qualityMetrics = [
    { label: 'Accuracy Score', value: '94.5%', status: 'success', trend: '+2.3%' },
    { label: 'Completeness', value: '91.2%', status: 'success', trend: '+1.5%' },
    { label: 'Consistency', value: '88.7%', status: 'warning', trend: '-0.8%' },
    { label: 'Reliability', value: '96.3%', status: 'success', trend: '+3.1%' }
  ];

  const validationRules = [
    {
      id: 1,
      name: 'Source Verification',
      description: 'Verify all responses against trusted sources',
      status: 'active',
      lastRun: '10 mins ago',
      passed: 1234,
      failed: 12
    },
    {
      id: 2,
      name: 'Fact Checking',
      description: 'Cross-reference facts with knowledge base',
      status: 'active',
      lastRun: '1 hour ago',
      passed: 3421,
      failed: 45
    },
    {
      id: 3,
      name: 'Consistency Check',
      description: 'Ensure responses are consistent across queries',
      status: 'active',
      lastRun: '3 hours ago',
      passed: 892,
      failed: 8
    },
    {
      id: 4,
      name: 'Bias Detection',
      description: 'Identify and flag potential biases',
      status: 'development',
      lastRun: 'Never',
      passed: 0,
      failed: 0
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-100';
      case 'warning':
        return 'text-yellow-600 bg-yellow-100';
      case 'error':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getRuleStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-700">Active</Badge>;
      case 'development':
        return <Badge variant="default" className="bg-yellow-100 text-yellow-700">In Development</Badge>;
      default:
        return <Badge variant="default" className="bg-gray-100 text-gray-700">Inactive</Badge>;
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
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold text-foreground">AssureIQ</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Quality assurance and validation for AI responses
          </p>
        </div>

        {/* Quality Metrics */}
        <div className="grid grid-cols-4 gap-3">
          {qualityMetrics.map((metric) => (
            <Card key={metric.label} className="p-3">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-muted-foreground">{metric.label}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(metric.status)}`}>
                  {metric.trend}
                </span>
              </div>
              <p className="text-lg font-semibold">{metric.value}</p>
            </Card>
          ))}
        </div>

        {/* Validation Rules */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Validation Rules</h2>
            </div>
            <Button size="sm" variant="outline">
              Configure Rules
            </Button>
          </div>

          <div className="space-y-3">
            {validationRules.map((rule) => (
              <div
                key={rule.id}
                className="p-3 border rounded hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-medium">{rule.name}</h3>
                      {getRuleStatusBadge(rule.status)}
                    </div>
                    <p className="text-xs text-muted-foreground">{rule.description}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-muted-foreground">Last run: {rule.lastRun}</span>
                  {rule.status === 'active' && (
                    <>
                      <div className="flex items-center gap-1">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span className="text-green-600">{rule.passed} passed</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <XCircle className="h-3 w-3 text-red-600" />
                        <span className="text-red-600">{rule.failed} failed</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Quality Trends */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Quality Trends</h2>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">This Week</span>
                <span className="text-xs font-medium">92.3% avg</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Last Week</span>
                <span className="text-xs font-medium">90.1% avg</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">This Month</span>
                <span className="text-xs font-medium">91.5% avg</span>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Recent Issues</h2>
            </div>
            <div className="space-y-2">
              <div className="p-2 bg-yellow-50 rounded">
                <p className="text-xs font-medium text-yellow-900">Inconsistent responses</p>
                <p className="text-xs text-yellow-700">3 instances detected today</p>
              </div>
              <div className="p-2 bg-red-50 rounded">
                <p className="text-xs font-medium text-red-900">Source verification failed</p>
                <p className="text-xs text-red-700">12 responses flagged</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
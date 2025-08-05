'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Badge } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { 
  Workflow, 
  Play, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  RefreshCw,
  Activity,
  TrendingUp,
  Users,
  DollarSign
} from 'lucide-react';

interface WorkflowStats {
  total: number;
  running: number;
  completed: number;
  failed: number;
  avgExecutionTime: number;
}

interface RecentWorkflow {
  id: string;
  type: string;
  status: string;
  startTime: string;
  duration?: number;
  proposalName?: string;
  amount?: number;
}

export default function WorkflowMonitor() {
  const [stats, setStats] = useState<WorkflowStats>({
    total: 0,
    running: 0,
    completed: 0,
    failed: 0,
    avgExecutionTime: 0
  });
  const [recentWorkflows, setRecentWorkflows] = useState<RecentWorkflow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadWorkflowData();
    // Set up real-time updates every 30 seconds
    const interval = setInterval(loadWorkflowData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadWorkflowData = async () => {
    try {
      // Mock data for demonstration
      const mockStats: WorkflowStats = {
        total: 12,
        running: 2,
        completed: 9,
        failed: 1,
        avgExecutionTime: 5.2
      };

      const mockRecentWorkflows: RecentWorkflow[] = [
        {
          id: 'capex-approval-26bdfd88',
          type: 'CapExApprovalWorkflow',
          status: 'COMPLETED',
          startTime: '2025-07-19T22:29:02',
          duration: 5,
          proposalName: 'New Server Infrastructure',
          amount: 150000
        },
        {
          id: 'capex-approval-aa704f4f',
          type: 'CapExApprovalWorkflow',
          status: 'COMPLETED',
          startTime: '2025-07-19T22:31:39',
          duration: 5,
          proposalName: 'Database Upgrade Project',
          amount: 75000
        },
        {
          id: 'capex-approval-new-001',
          type: 'CapExApprovalWorkflow',
          status: 'RUNNING',
          startTime: '2025-07-19T22:35:00',
          proposalName: 'AI Platform Development',
          amount: 500000
        }
      ];

      setStats(mockStats);
      setRecentWorkflows(mockRecentWorkflows);
    } catch (error) {
      console.error('Error loading workflow data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'RUNNING':
        return <Play className="w-4 h-4 text-blue-600" />;
      case 'COMPLETED':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'FAILED':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RUNNING':
        return 'bg-blue-100 text-blue-800';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Workflow className="w-8 h-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Play className="w-8 h-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Running</p>
                <p className="text-2xl font-bold text-gray-900">{stats.running}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <AlertCircle className="w-8 h-8 text-red-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Failed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.failed}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Clock className="w-8 h-8 text-purple-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Avg Time</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avgExecutionTime}s</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Workflows */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Recent Workflows
              </CardTitle>
              <CardDescription>
                Latest CapEx approval workflow executions
              </CardDescription>
            </div>
            <Button onClick={loadWorkflowData} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentWorkflows.map((workflow) => (
              <div
                key={workflow.id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  {getStatusIcon(workflow.status)}
                  <div>
                    <p className="font-medium text-gray-900">
                      {workflow.proposalName || workflow.type}
                    </p>
                    <p className="text-sm text-gray-500">
                      {workflow.id} • {formatDateTime(workflow.startTime)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  {workflow.amount && (
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        ${workflow.amount.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">Amount</p>
                    </div>
                  )}
                  
                  {workflow.duration && (
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatDuration(workflow.duration)}
                      </p>
                      <p className="text-xs text-gray-500">Duration</p>
                    </div>
                  )}
                  
                  <Badge className={getStatusColor(workflow.status)}>
                    {workflow.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 
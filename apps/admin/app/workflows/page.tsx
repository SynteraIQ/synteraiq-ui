'use client';

import { useState, useEffect } from 'react';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { Input } from '@ui/input';
import { Badge } from '@ui/badge';
import { 
  Workflow, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Play, 
  Pause, 
  RefreshCw,
  Eye,
  Filter,
  Search,
  Calendar,
  User,
  Building,
  DollarSign,
  TrendingUp,
  Activity,
  Layers,
  ArrowRight,
  CheckSquare,
  XCircle,
  MinusCircle
} from 'lucide-react';
import { ApiUtils } from '../../lib/api-utils';

interface WorkflowInstance {
  workflow_id: string;
  run_id: string;
  workflow_type: string;
  status: 'RUNNING' | 'COMPLETED' | 'FAILED' | 'TERMINATED' | 'TIMED_OUT';
  start_time: string;
  close_time?: string;
  execution_time?: number;
}

interface ApprovalStep {
  id: string;
  name: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'skipped';
  approver?: string;
  assigned_to?: string;
  due_date?: string;
  completed_at?: string;
  comments?: string;
  level: 'manager' | 'director' | 'executive' | 'auto';
}

interface CapExProposal {
  id: string;
  proposal_id: string;
  project_name: string;
  department: string;
  amount: number;
  approval_status: string;
  created_at: string;
  updated_at: string;
  workflow_request_id?: string;
}

const statusColors = {
  RUNNING: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  TERMINATED: 'bg-gray-100 text-gray-800',
  TIMED_OUT: 'bg-orange-100 text-orange-800'
};

const statusIcons = {
  RUNNING: Play,
  COMPLETED: CheckCircle,
  FAILED: AlertCircle,
  TERMINATED: XCircle,
  TIMED_OUT: Clock
};

const stepStatusColors = {
  pending: 'bg-gray-100 text-gray-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  skipped: 'bg-yellow-100 text-yellow-800'
};

const stepStatusIcons = {
  pending: Clock,
  in_progress: Activity,
  completed: CheckSquare,
  failed: XCircle,
  skipped: MinusCircle
};

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<WorkflowInstance[]>([]);
  const [proposals, setProposals] = useState<CapExProposal[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowInstance | null>(null);
  const [approvalSteps, setApprovalSteps] = useState<ApprovalStep[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isApiMode, setIsApiMode] = useState<boolean>(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Test API connectivity first
      const apiTest = await ApiUtils.testApiConnection();
      if (!apiTest.success) {
        setIsApiMode(false);
        // Use mock data if API is not available
        const mockWorkflows: WorkflowInstance[] = [
          {
            workflow_id: 'capex-approval-26bdfd88',
            run_id: '019824ce-1670-7864-96bc-b974432aebb9',
            workflow_type: 'CapExApprovalWorkflow',
            status: 'COMPLETED',
            start_time: '2025-07-19T22:29:02.704550+00:00',
            close_time: '2025-07-19T22:29:07.741169+00:00',
            execution_time: 5
          },
          {
            workflow_id: 'capex-approval-aa704f4f',
            run_id: '019824d0-7938-7167-8916-e74332c254b8',
            workflow_type: 'CapExApprovalWorkflow',
            status: 'COMPLETED',
            start_time: '2025-07-19T22:31:39.064092+00:00',
            close_time: '2025-07-19T22:31:44.080923+00:00',
            execution_time: 5
          }
        ];
        setWorkflows(mockWorkflows);
        return;
      }

      setIsApiMode(true);

      // Get authentication token
      const tokenResponse = await fetch('/api/auth/test-token?email=test@example.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!tokenResponse.ok) {
        throw new Error('Failed to get authentication token');
      }

      const tokenData = await tokenResponse.json();
      const token = tokenData.token;

      // Load CapEx proposals from backend
      const proposalsResponse = await fetch(`${ApiUtils.getBaseUrl()}/capex/proposals/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (proposalsResponse.ok) {
        const proposalsData = await proposalsResponse.json();
        setProposals(proposalsData.proposals || []);
      }

      // For now, we'll use mock workflow data since we don't have a direct API endpoint
      // In a real implementation, you would fetch workflow instances from Temporal
      const mockWorkflows: WorkflowInstance[] = [
        {
          workflow_id: 'capex-approval-26bdfd88',
          run_id: '019824ce-1670-7864-96bc-b974432aebb9',
          workflow_type: 'CapExApprovalWorkflow',
          status: 'COMPLETED',
          start_time: '2025-07-19T22:29:02.704550+00:00',
          close_time: '2025-07-19T22:29:07.741169+00:00',
          execution_time: 5
        },
        {
          workflow_id: 'capex-approval-aa704f4f',
          run_id: '019824d0-7938-7167-8916-e74332c254b8',
          workflow_type: 'CapExApprovalWorkflow',
          status: 'COMPLETED',
          start_time: '2025-07-19T22:31:39.064092+00:00',
          close_time: '2025-07-19T22:31:44.080923+00:00',
          execution_time: 5
        }
      ];
      
      setWorkflows(mockWorkflows);
      
    } catch (error) {
      console.error('Error loading workflows:', error);
      // Fallback to mock data on error
      const mockWorkflows: WorkflowInstance[] = [
        {
          workflow_id: 'capex-approval-26bdfd88',
          run_id: '019824ce-1670-7864-96bc-b974432aebb9',
          workflow_type: 'CapExApprovalWorkflow',
          status: 'COMPLETED',
          start_time: '2025-07-19T22:29:02.704550+00:00',
          close_time: '2025-07-19T22:29:07.741169+00:00',
          execution_time: 5
        }
      ];
      setWorkflows(mockWorkflows);
    } finally {
      setIsLoading(false);
    }
  };

  const getWorkflowStatus = async (workflowId: string) => {
    try {
      const response = await fetch(`/api/temporal/capex/status/${workflowId}`);
      if (response.ok) {
        const status = await response.json();
        return status;
      }
    } catch (error) {
      console.error('Error fetching workflow status:', error);
    }
    return null;
  };

  const loadApprovalSteps = async (workflowId: string) => {
    // Mock approval steps based on workflow
    const mockSteps: ApprovalStep[] = [
      {
        id: '1',
        name: 'Initial Review',
        status: 'completed',
        approver: 'Manager',
        completed_at: '2025-07-19T22:29:03',
        level: 'manager'
      },
      {
        id: '2',
        name: 'Department Approval',
        status: 'completed',
        approver: 'Director',
        completed_at: '2025-07-19T22:29:05',
        level: 'director'
      },
      {
        id: '3',
        name: 'Final Approval',
        status: 'completed',
        approver: 'Executive',
        completed_at: '2025-07-19T22:29:07',
        level: 'executive'
      }
    ];
    
    setApprovalSteps(mockSteps);
  };

  const handleWorkflowSelect = async (workflow: WorkflowInstance) => {
    setSelectedWorkflow(workflow);
    await loadApprovalSteps(workflow.workflow_id);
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

  const filteredWorkflows = workflows.filter(workflow => {
    const matchesSearch = workflow.workflow_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         workflow.workflow_type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || workflow.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Workflow Management</h1>
          <p className="text-gray-600 mt-2">Monitor and manage CapEx approval workflows</p>
        </div>
        <Button onClick={loadData} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Workflow className="w-8 h-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Total Workflows</p>
                <p className="text-2xl font-bold text-gray-900">{workflows.length}</p>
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
                <p className="text-2xl font-bold text-gray-900">
                  {workflows.filter(w => w.status === 'COMPLETED').length}
                </p>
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
                <p className="text-2xl font-bold text-gray-900">
                  {workflows.filter(w => w.status === 'RUNNING').length}
                </p>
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
                <p className="text-2xl font-bold text-gray-900">
                  {workflows.filter(w => w.status === 'FAILED').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Workflows List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Workflow className="w-5 h-5 mr-2" />
                Workflow Instances
              </CardTitle>
              <CardDescription>
                Recent CapEx approval workflows and their status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search workflows..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border rounded-md px-3 py-2"
                >
                  <option value="all">All Status</option>
                  <option value="RUNNING">Running</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="FAILED">Failed</option>
                  <option value="TERMINATED">Terminated</option>
                </select>
              </div>

              {/* Workflows List */}
              <div className="space-y-3">
                {filteredWorkflows.map((workflow) => {
                  const StatusIcon = statusIcons[workflow.status];
                  return (
                    <div
                      key={workflow.workflow_id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedWorkflow?.workflow_id === workflow.workflow_id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleWorkflowSelect(workflow)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <StatusIcon className="w-5 h-5" />
                          <div>
                            <p className="font-medium text-gray-900">
                              {workflow.workflow_type}
                            </p>
                            <p className="text-sm text-gray-500">
                              {workflow.workflow_id}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className={statusColors[workflow.status]}>
                            {workflow.status}
                          </Badge>
                          {workflow.execution_time && (
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDuration(workflow.execution_time)}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        Started: {formatDateTime(workflow.start_time)}
                        {workflow.close_time && (
                          <span className="ml-4">
                            Completed: {formatDateTime(workflow.close_time)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Approval Steps */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Layers className="w-5 h-5 mr-2" />
                Approval Steps
              </CardTitle>
              <CardDescription>
                {selectedWorkflow ? 'Workflow approval process' : 'Select a workflow to view steps'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedWorkflow ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 mb-4">
                    <Workflow className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-gray-900">
                      {selectedWorkflow.workflow_type}
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    {approvalSteps.map((step, index) => {
                      const StepIcon = stepStatusIcons[step.status];
                      return (
                        <div key={step.id} className="flex items-start space-x-3">
                          <div className="flex-shrink-0">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              step.status === 'completed' ? 'bg-green-100' : 
                              step.status === 'in_progress' ? 'bg-blue-100' : 'bg-gray-100'
                            }`}>
                              <StepIcon className="w-4 h-4" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium text-gray-900">
                                {step.name}
                              </p>
                              <Badge className={stepStatusColors[step.status]}>
                                {step.status}
                              </Badge>
                            </div>
                            {step.approver && (
                              <p className="text-xs text-gray-500 mt-1">
                                Approver: {step.approver}
                              </p>
                            )}
                            {step.completed_at && (
                              <p className="text-xs text-gray-500">
                                Completed: {formatDateTime(step.completed_at)}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Layers className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Select a workflow to view approval steps</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 
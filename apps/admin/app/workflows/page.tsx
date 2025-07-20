'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { Input } from '@ui/input';
import { Badge } from '@ui/badge';
import { Textarea } from '@ui/textarea';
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
  MinusCircle,
  Plus,
  MoreHorizontal,
  Settings,
  Download,
  Upload,
  Trash2,
  Edit,
  Copy,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Timer,
  Users,
  FileText,
  BarChart3,
  PieChart,
  TrendingDown,
  Zap,
  Target,
  Award,
  Star,
  AlertTriangle,
  Info,
  HelpCircle,
  Mail,
  Phone,
  MapPin,
  Globe,
  Shield,
  Lock,
  Unlock,
  Key,
  Database,
  Server,
  Cloud,
  Wifi,
  WifiOff,
  Signal,
  Power,
  PowerOff,
  Volume2,
  Volume1,
  VolumeX,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Camera,
  CameraOff,
  Image,
  File,
  Folder,
  FolderOpen,
  HardDrive,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Printer,
  Keyboard,
  Mouse,
  Headphones,
  Speaker,
  Gamepad2,
  Tv,
  Radio,
  Watch,
  Compass,
  Navigation,
  Map,
  Satellite,
  Rocket,
  Plane,
  Car,
  Truck,
  Ship,
  Train,
  Bus,
  Bike,
  Grid3X3,
  List
} from 'lucide-react';
import { ApiUtils } from '@/lib/api-utils';

// Types
interface CapExProposal {
  id: string;
  project_name: string;
  department: string;
  amount: number;
  description?: string;
  approval_status: 'draft' | 'under_review' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
  category?: string;
  aop_project_id?: string;
  expected_roi?: number;
  cost_details?: any;
  attachments?: any[];
  business_case?: string;
  workflow_request_id?: string;
}

interface WorkflowInstance {
  workflow_id: string;
  run_id: string;
  workflow_type: string;
  status: 'RUNNING' | 'COMPLETED' | 'FAILED' | 'PENDING' | 'CANCELLED';
  start_time: string;
  end_time?: string;
  proposal_name: string;
  amount: number;
  department: string;
  current_step?: number;
  total_steps?: number;
  approvers?: Array<{
    name: string;
    role: string;
    status: 'pending' | 'approved' | 'rejected';
  }>;
}

interface WorkflowStats {
  total: number;
  running: number;
  completed: number;
  failed: number;
  pending: number;
  success_rate: number;
}

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<WorkflowInstance[]>([]);
  const [proposals, setProposals] = useState<CapExProposal[]>([]);
  const [stats, setStats] = useState<WorkflowStats>({
    total: 0,
    running: 0,
    completed: 0,
    failed: 0,
    pending: 0,
    success_rate: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isStartingWorkflow, setIsStartingWorkflow] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowInstance | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards');

  // Fetch data on component mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Get authentication token
      const tokenResponse = await fetch('/api/auth/test-token?email=test@example.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!tokenResponse.ok) {
        throw new Error('Failed to get authentication token');
      }

      const tokenData = await tokenResponse.json();
      const token = tokenData.token;

      // Fetch proposals
      const proposalsResponse = await fetch(`${ApiUtils.getBaseUrl()}/capex/proposals/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (proposalsResponse.ok) {
        const proposalsData = await proposalsResponse.json();
        const proposalsList = proposalsData.items || proposalsData.proposals || [];
        setProposals(proposalsList);
        
        // Transform ALL proposals into workflow instances
        // Treat proposals as workflow instances based on their approval status
        const workflowInstances: WorkflowInstance[] = proposalsList.map((proposal: CapExProposal) => ({
          workflow_id: proposal.id, // Use proposal ID as workflow ID
          run_id: proposal.id,
          workflow_type: 'CapExApprovalWorkflow',
          status: proposal.approval_status === 'approved' ? 'COMPLETED' : 
                 proposal.approval_status === 'rejected' ? 'FAILED' :
                 proposal.approval_status === 'under_review' ? 'RUNNING' : 'PENDING',
          start_time: proposal.created_at,
          end_time: proposal.updated_at,
          proposal_name: proposal.project_name,
          amount: proposal.amount,
          department: proposal.department,
          current_step: proposal.approval_status === 'draft' ? 0 :
                       proposal.approval_status === 'under_review' ? 1 :
                       proposal.approval_status === 'approved' ? 3 : 2,
          total_steps: 3,
          approvers: [
            {
              name: 'Manager Approval',
              role: 'Manager',
              status: proposal.approval_status === 'draft' ? 'pending' :
                     proposal.approval_status === 'under_review' ? 'pending' :
                     proposal.approval_status === 'approved' ? 'approved' : 'rejected'
            },
            {
              name: 'Director Review',
              role: 'Director',
              status: proposal.approval_status === 'draft' ? 'pending' :
                     proposal.approval_status === 'under_review' ? 'pending' :
                     proposal.approval_status === 'approved' ? 'approved' : 'rejected'
            },
            {
              name: 'Final Approval',
              role: 'Executive',
              status: proposal.approval_status === 'draft' ? 'pending' :
                     proposal.approval_status === 'under_review' ? 'pending' :
                     proposal.approval_status === 'approved' ? 'approved' : 'rejected'
            }
          ]
        }));

        setWorkflows(workflowInstances);
        
        // Calculate stats
        const total = workflowInstances.length;
        const running = workflowInstances.filter(w => w.status === 'RUNNING').length;
        const completed = workflowInstances.filter(w => w.status === 'COMPLETED').length;
        const failed = workflowInstances.filter(w => w.status === 'FAILED').length;
        const pending = workflowInstances.filter(w => w.status === 'PENDING').length;
        const success_rate = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        setStats({
          total,
          running,
          completed,
          failed,
          pending,
          success_rate
        });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter workflows based on search and status
  const filteredWorkflows = workflows.filter(workflow => {
    const matchesSearch = workflow.proposal_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         workflow.workflow_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         workflow.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || workflow.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  // Proposals that can start workflows (draft status)
  const proposalsWithoutWorkflows = proposals.filter(proposal => proposal.approval_status === 'draft');

  const startWorkflowForProposal = async (proposal: CapExProposal) => {
    try {
      setIsStartingWorkflow(true);
      
      const tokenResponse = await fetch('/api/auth/test-token?email=test@example.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!tokenResponse.ok) {
        throw new Error('Failed to get authentication token');
      }

      const tokenData = await tokenResponse.json();
      const token = tokenData.token;

      // Update proposal status to under_review instead of using workflow endpoint
      const response = await fetch(`${ApiUtils.getBaseUrl()}/capex/proposals/${proposal.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          approval_status: 'under_review'
        })
      });

      if (response.ok) {
        // Refresh data to show updated status
        await fetchData();
      } else {
        console.error('Failed to start workflow');
      }
    } catch (error) {
      console.error('Error starting workflow:', error);
    } finally {
      setIsStartingWorkflow(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'RUNNING':
        return <Activity className="h-4 w-4 text-blue-600" />;
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'FAILED':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'PENDING':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return <MinusCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RUNNING':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'FAILED':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Workflows</h1>
            <p className="text-gray-600 mt-2">Manage and monitor approval workflows</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              onClick={fetchData}
              variant="outline"
              size="sm"
              className="flex items-center space-x-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </Button>
            <Button
              onClick={() => setShowDetails(!showDetails)}
              variant="outline"
              size="sm"
              className="flex items-center space-x-2"
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white shadow-sm border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Workflows</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Workflow className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-sm border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Running</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.running}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Activity className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-sm border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-sm border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Success Rate</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.success_rate}%</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm border-0 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search workflows by name, ID, or department..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="running">Running</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="pending">Pending</option>
              </select>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center space-x-2"
              >
                <Filter className="h-4 w-4" />
                <span>Filter</span>
              </Button>
              <div className="flex border border-gray-200 rounded-md">
                <Button
                  variant={viewMode === 'cards' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('cards')}
                  className="rounded-r-none border-r border-gray-200"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="rounded-l-none"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Proposals Without Workflows */}
        {proposalsWithoutWorkflows.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border-0 p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Draft Proposals</h3>
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                {proposalsWithoutWorkflows.length} pending
              </Badge>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {proposalsWithoutWorkflows.slice(0, 3).map((proposal) => (
                <Card key={proposal.id} className="bg-white border-gray-200">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-900">
                      {proposal.project_name}
                    </CardTitle>
                    <CardDescription className="text-xs text-gray-600">
                      {proposal.department} • {formatCurrency(proposal.amount)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Button
                      onClick={() => startWorkflowForProposal(proposal)}
                      disabled={isStartingWorkflow}
                      size="sm"
                      className="w-full"
                    >
                      {isStartingWorkflow ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Starting...
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          Start Workflow
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Workflow Views */}
        {viewMode === 'cards' ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredWorkflows.map((workflow) => (
              <Card key={workflow.workflow_id} className="hover:shadow-lg transition-shadow bg-white border-gray-200">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-semibold text-gray-900">
                        {workflow.proposal_name}
                      </CardTitle>
                      <CardDescription className="text-sm text-gray-600 mt-1">
                        {workflow.department} • {formatCurrency(workflow.amount)}
                      </CardDescription>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(workflow.status)}
                      <Badge className={`${getStatusColor(workflow.status)}`}>
                        {workflow.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  {/* Approval Steps */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-gray-700">Approval Progress</span>
                      <span className="text-xs text-gray-500">
                        Step {workflow.current_step || 1} of {workflow.total_steps || 3}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      {workflow.approvers?.map((approver, index) => {
                        const stepNumber = index + 1;
                        const currentStep = workflow.current_step || 1;
                        const isCompleted = stepNumber < currentStep;
                        const isCurrent = stepNumber === currentStep;
                        const isPending = stepNumber > currentStep;
                        
                        return (
                          <div key={index} className="flex items-center space-x-3">
                            <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                              isCompleted ? 'bg-green-100 text-green-600' :
                              isCurrent ? 'bg-blue-100 text-blue-600 animate-pulse' :
                              'bg-gray-100 text-gray-400'
                            }`}>
                              {isCompleted ? (
                                <CheckSquare className="h-3 w-3" />
                              ) : (
                                stepNumber
                              )}
                            </div>
                            <div className="flex-1">
                              <p className={`text-xs font-medium ${
                                isCompleted ? 'text-green-700' :
                                isCurrent ? 'text-blue-700' :
                                'text-gray-500'
                              }`}>
                                {approver.name}
                              </p>
                              <p className="text-xs text-gray-400">{approver.role}</p>
                            </div>
                            <div className="text-xs">
                              {isCompleted && <span className="text-green-600">✓ Approved</span>}
                              {isCurrent && <span className="text-blue-600">In Progress</span>}
                              {isPending && <span className="text-gray-400">Pending</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Workflow Details */}
                  <div className="space-y-2 text-xs text-gray-600">
                    <div className="flex justify-between">
                      <span>Started:</span>
                      <span>{formatDate(workflow.start_time)}</span>
                    </div>
                    {workflow.end_time && (
                      <div className="flex justify-between">
                        <span>Completed:</span>
                        <span>{formatDate(workflow.end_time)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Workflow ID:</span>
                      <span className="font-mono text-xs">{workflow.workflow_id.slice(0, 8)}...</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                    <Button
                      onClick={() => setSelectedWorkflow(workflow)}
                      variant="outline"
                      size="sm"
                      className="flex items-center space-x-2 bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 hover:text-blue-800 transition-all duration-200 shadow-sm"
                    >
                      <Eye className="h-4 w-4" />
                      <span className="font-medium">Details</span>
                    </Button>
                    
                    <div className="flex items-center space-x-2">
                      {workflow.status === 'RUNNING' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex items-center space-x-2 bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 hover:border-amber-300 hover:text-amber-800 transition-all duration-200 shadow-sm"
                        >
                          <Pause className="h-4 w-4" />
                          <span className="font-medium">Pause</span>
                        </Button>
                      )}
                      {workflow.status === 'COMPLETED' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex items-center space-x-2 bg-green-50 border-green-200 text-green-700 hover:bg-green-100 hover:border-green-300 hover:text-green-800 transition-all duration-200 shadow-sm"
                        >
                          <Download className="h-4 w-4" />
                          <span className="font-medium">Export</span>
                        </Button>
                      )}
                      {workflow.status === 'FAILED' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex items-center space-x-2 bg-red-50 border-red-200 text-red-700 hover:bg-red-100 hover:border-red-300 hover:text-red-800 transition-all duration-200 shadow-sm"
                        >
                          <RefreshCw className="h-4 w-4" />
                          <span className="font-medium">Retry</span>
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center space-x-2 bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-800 transition-all duration-200 shadow-sm"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Workflow
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Progress
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Started
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredWorkflows.map((workflow) => (
                    <tr key={workflow.workflow_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {workflow.proposal_name}
                          </div>
                          <div className="text-sm text-gray-500 font-mono">
                            {workflow.workflow_id.slice(0, 8)}...
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {workflow.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(workflow.amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(workflow.status)}
                          <Badge className={`${getStatusColor(workflow.status)}`}>
                            {workflow.status}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-gray-700">Approval Progress</span>
                            <span className="text-xs text-gray-500">
                              Step {workflow.current_step || 1} of {workflow.total_steps || 3}
                            </span>
                          </div>
                          
                          <div className="space-y-1">
                            {workflow.approvers?.map((approver, index) => {
                              const stepNumber = index + 1;
                              const currentStep = workflow.current_step || 1;
                              const isCompleted = stepNumber < currentStep;
                              const isCurrent = stepNumber === currentStep;
                              const isPending = stepNumber > currentStep;
                              
                              return (
                                <div key={index} className="flex items-center space-x-2">
                                  <div className={`flex items-center justify-center w-5 h-5 rounded-full text-xs font-medium ${
                                    isCompleted ? 'bg-green-100 text-green-600' :
                                    isCurrent ? 'bg-blue-100 text-blue-600 animate-pulse' :
                                    'bg-gray-100 text-gray-400'
                                  }`}>
                                    {isCompleted ? (
                                      <CheckSquare className="h-2.5 w-2.5" />
                                    ) : (
                                      stepNumber
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-xs font-medium truncate ${
                                      isCompleted ? 'text-green-700' :
                                      isCurrent ? 'text-blue-700' :
                                      'text-gray-500'
                                    }`}>
                                      {approver.name}
                                    </p>
                                    <p className="text-xs text-gray-400 truncate">{approver.role}</p>
                                  </div>
                                  <div className="text-xs flex-shrink-0">
                                    {isCompleted && <span className="text-green-600">✓</span>}
                                    {isCurrent && <span className="text-blue-600">→</span>}
                                    {isPending && <span className="text-gray-400">⋯</span>}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(workflow.start_time)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <Button
                            onClick={() => setSelectedWorkflow(workflow)}
                            variant="outline"
                            size="sm"
                            className="flex items-center space-x-1.5 bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 hover:text-blue-800 transition-all duration-200 shadow-sm"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span className="font-medium">View</span>
                          </Button>
                          {workflow.status === 'RUNNING' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex items-center space-x-1.5 bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 hover:border-amber-300 hover:text-amber-800 transition-all duration-200 shadow-sm"
                            >
                              <Pause className="h-3.5 w-3.5" />
                              <span className="font-medium">Pause</span>
                            </Button>
                          )}
                          {workflow.status === 'COMPLETED' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex items-center space-x-1.5 bg-green-50 border-green-200 text-green-700 hover:bg-green-100 hover:border-green-300 hover:text-green-800 transition-all duration-200 shadow-sm"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span className="font-medium">Export</span>
                            </Button>
                          )}
                          {workflow.status === 'FAILED' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex items-center space-x-1.5 bg-red-50 border-red-200 text-red-700 hover:bg-red-100 hover:border-red-300 hover:text-red-800 transition-all duration-200 shadow-sm"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              <span className="font-medium">Retry</span>
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredWorkflows.length === 0 && !loading && (
          <div className="text-center py-12">
            <Workflow className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No workflows found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria.'
                : 'No workflows have been created yet.'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <Button onClick={() => window.location.href = '/capex-request'}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Proposal
              </Button>
            )}
          </div>
        )}

        {/* Workflow Details Modal */}
        {selectedWorkflow && (
          <div className="fixed inset-0 bg-gray-100 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">Workflow Details</h2>
                  <Button
                    onClick={() => setSelectedWorkflow(null)}
                    variant="ghost"
                    size="sm"
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {selectedWorkflow.proposal_name}
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Department:</span>
                        <p className="font-medium">{selectedWorkflow.department}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Amount:</span>
                        <p className="font-medium">{formatCurrency(selectedWorkflow.amount)}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Status:</span>
                        <Badge className={`${getStatusColor(selectedWorkflow.status)}`}>
                          {selectedWorkflow.status}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-gray-600">Workflow ID:</span>
                        <p className="font-mono text-xs">{selectedWorkflow.workflow_id}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-3">Approval Timeline</h4>
                    <div className="space-y-3">
                      {selectedWorkflow.approvers?.map((approver, index) => (
                        <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{approver.name}</p>
                            <p className="text-sm text-gray-600">{approver.role}</p>
                          </div>
                          <Badge className={
                            approver.status === 'approved' ? 'bg-green-100 text-green-800' :
                            approver.status === 'rejected' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }>
                            {approver.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-3">Timeline</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Started:</span>
                        <span>{formatDate(selectedWorkflow.start_time)}</span>
                      </div>
                      {selectedWorkflow.end_time && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Completed:</span>
                          <span>{formatDate(selectedWorkflow.end_time)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="p-6 border-t border-gray-200">
                <div className="flex justify-end space-x-3">
                  <Button
                    onClick={() => setSelectedWorkflow(null)}
                    variant="outline"
                  >
                    Close
                  </Button>
                  <Button>
                    <Download className="h-4 w-4 mr-2" />
                    Export Details
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 
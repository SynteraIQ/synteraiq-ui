'use client';

import { useState, useEffect } from 'react';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { Input } from '@ui/input';
import { Textarea } from '@ui/textarea';
import { Badge } from '@ui/badge';
import { 
  FileText, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash2,
  Calendar,
  DollarSign,
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowUpRight,
  List,
  Grid3X3,
  Building,
  Target,
  FileSpreadsheet,
  Workflow,
  Activity,
  CheckSquare,
  XCircle,
  MinusCircle,
  Layers,
  RefreshCw
} from 'lucide-react';
import { ApiUtils } from '../../lib/api-utils';
import { getToken } from '../../lib/api';

// AOP Project interface for dropdown
interface AOPProject {
  id: string;
  project_name: string;
  department: string;
  budget_amount: number;
  project_type?: string;
  description?: string;
  fiscal_year?: number;
  priority?: string;
  is_active: boolean;
}

// Backend schema interface - matches exactly what the API expects
interface CapExProposalCreate {
  project_name: string;
  department: string;
  amount: number;
  description?: string;
  aop_project_id?: string;
  project_type?: 'infrastructure' | 'software' | 'equipment' | 'building' | 'technology' | 'other';
  category?: 'budgeted' | 'unbudgeted';  // New field for budgeted/unbudgeted
  risk_level?: 'low' | 'medium' | 'high' | 'critical';
  timeline_months?: number;
  start_date?: string;
  end_date?: string;
  business_case?: string;
  expected_roi?: number;  // ROI percentage
  cost_details?: Record<string, any>;  // Detailed cost breakdown
  attachments?: Array<Record<string, any>>;  // File attachments
}

// Frontend display interface for existing proposals
interface CapExRequest {
  id: string;
  title: string;
  description: string;
  department: string;
  requestor: string;
  amount: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'in_progress';
  category: string;
  justification: string;
  expectedROI: number;
  timeline: string;
  attachments: string[];
  submittedDate: string;
  lastUpdated: string;
  approvers: string[];
  comments: Array<{
    id: string;
    user: string;
    comment: string;
    date: string;
  }>;
  workflow_id?: string;
  workflow_status?: string;
  approval_steps?: Array<{
    id: string;
    name: string;
    status: 'pending' | 'in_progress' | 'completed' | 'failed';
    approver?: string;
    completed_at?: string;
  }>;
}

const statusColors = {
  draft: 'bg-gray-100 text-gray-800',
  submitted: 'bg-blue-100 text-blue-800',
  under_review: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  in_progress: 'bg-purple-100 text-purple-800'
};

const priorityColors = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800'
};

const statusIcons = {
  draft: Clock,
  submitted: FileText,
  under_review: AlertCircle,
  approved: CheckCircle,
  rejected: AlertCircle,
  in_progress: TrendingUp
};

export default function CapExRequestPage() {
  const [requests, setRequests] = useState<CapExRequest[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string>('');
  const [aopProjects, setAopProjects] = useState<AOPProject[]>([]);
  const [isLoadingAOP, setIsLoadingAOP] = useState(false);
  const [formData, setFormData] = useState<CapExProposalCreate>({
    project_name: '',
    department: 'N/A', // Default since we removed department field
    amount: 0,
    description: '',
    aop_project_id: '',
    category: 'unbudgeted',  // Default to unbudgeted
    business_case: '',
    expected_roi: undefined,
    cost_details: {},
    attachments: []
  });

  // Fetch AOP projects for dropdown
  const fetchAOPProjects = async () => {
    try {
      setIsLoadingAOP(true);
      
      // Get authentication token and fetch AOP projects from backend
      const token = await getToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'}/capex/aop/projects-for-proposals`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.projects) {
          setAopProjects(data.projects);
        } else {
          // Use mock data if API response is not as expected
          console.warn('AOP API response not as expected, using mock data');
          setAopProjects(getMockAOPProjects());
        }
      } else {
        // Use mock data if API fails
        console.warn('AOP API failed, using mock data');
        setAopProjects(getMockAOPProjects());
      }
    } catch (error) {
      console.error('Error fetching AOP projects:', error);
      // Use mock data as fallback
      setAopProjects(getMockAOPProjects());
    } finally {
      setIsLoadingAOP(false);
    }
  };

  // Mock AOP projects for fallback
  const getMockAOPProjects = (): AOPProject[] => [
    {
      id: '1',
      project_name: 'Cloud Infrastructure Upgrade',
      department: 'IT',
      budget_amount: 1200000,
      project_type: 'infrastructure',
      description: 'Upgrade cloud infrastructure for better performance',
      fiscal_year: 2025,
      priority: 'high',
      is_active: true
    },
    {
      id: '2',
      project_name: 'Manufacturing Equipment',
      department: 'Operations',
      budget_amount: 800000,
      project_type: 'equipment',
      description: 'New manufacturing equipment for production line',
      fiscal_year: 2025,
      priority: 'medium',
      is_active: true
    },
    {
      id: '3',
      project_name: 'Marketing Campaign Platform',
      department: 'Marketing',
      budget_amount: 500000,
      project_type: 'software',
      description: 'Digital marketing campaign management platform',
      fiscal_year: 2025,
      priority: 'low',
      is_active: true
    }
  ];

  // Load AOP projects when component mounts
  useEffect(() => {
    fetchAOPProjects();
  }, []);

  // Handle AOP project selection
  const handleAOPProjectChange = (aopProjectId: string) => {
    if (!aopProjectId) {
      // Reset form if no AOP project selected
      setFormData(prev => ({
        ...prev,
        aop_project_id: '',
        project_name: '',
        amount: 0
      }));
      return;
    }

    // Find the selected AOP project
    const selectedProject = aopProjects.find(project => project.id === aopProjectId);
    if (selectedProject) {
      setFormData(prev => ({
        ...prev,
        aop_project_id: aopProjectId,
        project_name: selectedProject.project_name,
        amount: selectedProject.budget_amount,
        category: 'budgeted' as const
      }));
    }
  };

  // Handle category change
  const handleCategoryChange = (category: 'budgeted' | 'unbudgeted') => {
    setFormData(prev => ({
      ...prev,
      category,
      // Clear AOP project if switching to unbudgeted
      aop_project_id: category === 'unbudgeted' ? '' : prev.aop_project_id,
      // Clear project name if switching to unbudgeted
      project_name: category === 'unbudgeted' ? '' : prev.project_name
    }));
  };

  // Load data from backend
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setApiError('');

        // Get authentication token and fetch CapEx proposals from backend
        const token = await getToken();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'}/capex/proposals/`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          console.log('API Response:', data); // Debug log
          
          // Handle paginated response structure
          const proposals = data.items || data.proposals || [];
          
          if (proposals.length > 0) {
            // Transform backend data to frontend format
            const transformedRequests = proposals.map((proposal: any) => ({
              id: proposal.id,
              title: proposal.project_name,
              description: proposal.description || '',
              department: proposal.department || 'N/A',
              requestor: 'Current User', // Backend doesn't provide requestor name
              amount: proposal.amount,
              priority: proposal.risk_level === 'high' ? 'high' : 
                       proposal.risk_level === 'critical' ? 'critical' : 
                       proposal.risk_level === 'low' ? 'low' : 'medium',
              status: proposal.approval_status,
              category: proposal.category || proposal.project_type || 'Other',
              justification: proposal.business_case || '',
              expectedROI: proposal.expected_roi || 15, // Use actual ROI if available
              timeline: proposal.timeline_months ? `${proposal.timeline_months} months` : 'Not specified',
              attachments: proposal.attachments || [],
              submittedDate: proposal.created_at,
              lastUpdated: proposal.updated_at,
              approvers: [],
              comments: [],
              workflow_id: proposal.workflow_request_id,
              workflow_status: 'ACTIVE', // Default status
              approval_steps: [
                {
                  id: '1',
                  name: 'Initial Review',
                  status: proposal.approval_status === 'approved' ? 'completed' : 
                         proposal.approval_status === 'under_review' ? 'in_progress' : 'pending',
                  approver: 'Manager'
                },
                {
                  id: '2',
                  name: 'Department Approval',
                  status: proposal.approval_status === 'approved' ? 'completed' : 'pending',
                  approver: 'Director'
                },
                {
                  id: '3',
                  name: 'Final Approval',
                  status: proposal.approval_status === 'approved' ? 'completed' : 'pending',
                  approver: 'Executive'
                }
              ]
            }));
            console.log('Transformed requests:', transformedRequests); // Debug log
            setRequests(transformedRequests);
          } else {
            console.log('No proposals found in response'); // Debug log
            setRequests([]);
          }
        } else {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to fetch proposals');
        }
      } catch (error: any) {
        console.error('Error loading CapEx requests:', error);
        setApiError(error.message || 'Failed to load data');
        setRequests([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Filter requests based on search and filters
  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.requestor.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter;
    const matchesDepartment = departmentFilter === 'all' || request.department === departmentFilter;

    return matchesSearch && matchesStatus && matchesPriority && matchesDepartment;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsLoading(true);

      // Get authentication token and submit proposal
      const token = await getToken();

      // Form data already matches backend schema - no transformation needed
      const proposalData: CapExProposalCreate = {
        project_name: formData.project_name,
        department: 'N/A', // Default since we removed department field
        amount: formData.amount,
        description: formData.description,
        aop_project_id: formData.aop_project_id || undefined,
        category: formData.category || undefined,
        business_case: formData.business_case || undefined,
        expected_roi: formData.expected_roi,
        cost_details: formData.cost_details,
        attachments: formData.attachments
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'}/capex/proposals/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(proposalData)
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Create proposal response:', data); // Debug log
        
        if (data.success) {
          // Transform the created proposal to frontend format
          const newRequest: CapExRequest = {
            id: data.proposal.id,
            title: data.proposal.project_name,
            description: data.proposal.description || '',
            department: data.proposal.department || 'N/A',
            requestor: 'Current User',
            amount: data.proposal.amount,
            priority: data.proposal.risk_level === 'high' ? 'high' : 
                     data.proposal.risk_level === 'critical' ? 'critical' : 
                     data.proposal.risk_level === 'low' ? 'low' : 'medium',
            status: data.proposal.approval_status,
            category: data.proposal.category || data.proposal.project_type || 'Other',
            justification: data.proposal.business_case || '',
            expectedROI: data.proposal.expected_roi || 15,
            timeline: data.proposal.timeline_months ? `${data.proposal.timeline_months} months` : 'Not specified',
            attachments: data.proposal.attachments || [],
            submittedDate: data.proposal.created_at,
            lastUpdated: data.proposal.updated_at,
            approvers: [],
            comments: [],
            workflow_id: data.workflow?.workflow_id,
            workflow_status: data.workflow?.status || 'STARTED',
            approval_steps: [
              {
                id: '1',
                name: 'Initial Review',
                status: 'pending',
                approver: 'Manager'
              },
              {
                id: '2',
                name: 'Department Approval',
                status: 'pending',
                approver: 'Director'
              },
              {
                id: '3',
                name: 'Final Approval',
                status: 'pending',
                approver: 'Executive'
              }
            ]
          };
          
          // Add the new request to the list
          setRequests(prev => [newRequest, ...prev]);
          
          // Reset form
          setFormData({
            project_name: '',
            department: 'N/A',
            amount: 0,
            description: '',
            aop_project_id: '',
            category: 'unbudgeted',
            business_case: '',
            expected_roi: undefined,
            cost_details: {},
            attachments: []
          });
          
          setShowForm(false);
          alert('Proposal submitted successfully!');
        } else {
          throw new Error(data.message || 'Failed to create proposal');
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create proposal');
      }
    } catch (error: any) {
      console.error('Error creating CapEx request:', error);
      alert(`Error creating proposal: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusIcon = (status: CapExRequest['status']) => {
    const Icon = statusIcons[status];
    return <Icon className="w-4 h-4" />;
  };

  const WorkflowStatus = ({ request }: { request: CapExRequest }) => {
    if (!request.workflow_id) {
      return (
        <div className="text-center py-4 text-gray-500">
          <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">No workflow started</p>
        </div>
      );
    }

    const stepStatusIcons = {
      pending: Clock,
      in_progress: Activity,
      completed: CheckSquare,
      failed: XCircle
    };

    const stepStatusColors = {
      pending: 'bg-gray-100 text-gray-800',
      in_progress: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800'
    };

    return (
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Workflow className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-medium text-gray-900">Approval Workflow</span>
          <Badge className="bg-blue-100 text-blue-800 text-xs">
            {request.workflow_status || 'Active'}
          </Badge>
        </div>
        
        {request.approval_steps && request.approval_steps.length > 0 ? (
          <div className="space-y-2">
            {request.approval_steps.map((step) => {
              const StepIcon = stepStatusIcons[step.status];
              return (
                <div key={step.id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    step.status === 'completed' ? 'bg-green-100' : 
                    step.status === 'in_progress' ? 'bg-blue-100' : 'bg-gray-100'
                  }`}>
                    <StepIcon className="w-3 h-3" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{step.name}</p>
                    {step.approver && (
                      <p className="text-xs text-gray-500">Approver: {step.approver}</p>
                    )}
                  </div>
                  <Badge className={stepStatusColors[step.status]}>
                    {step.status}
                  </Badge>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-2 text-gray-500">
            <Layers className="w-6 h-6 mx-auto mb-1 text-gray-300" />
            <p className="text-xs">No approval steps available</p>
          </div>
        )}
      </div>
    );
  };

  // Grid View Component
  const GridView = ({ requests }: { requests: CapExRequest[] }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {requests.map((request) => (
        <Card key={request.id} className="bg-white shadow-sm border-0 hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg font-semibold text-gray-900 mb-2">
                  {request.title}
                </CardTitle>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(request.status)}
                  <Badge className={`${statusColors[request.status]}`}>
                    {request.status.replace('_', ' ')}
                  </Badge>
                  <Badge className={`${priorityColors[request.priority]}`}>
                    {request.priority}
                  </Badge>
                </div>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="pt-0 space-y-3">
            {/* Key Info */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">{request.department}</span>
              <span className="font-semibold text-gray-900">{formatCurrency(request.amount)}</span>
            </div>
            
            {/* Requestor & Date */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">{request.requestor}</span>
              <span className="text-gray-500">{new Date(request.submittedDate).toLocaleDateString()}</span>
            </div>

            {/* ROI & Timeline */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">ROI: {request.expectedROI}%</span>
              <span className="text-gray-500">{request.timeline}</span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm" className="text-xs">
                  <Eye className="h-3 w-3 mr-1" />
                  View
                </Button>
                <Button variant="outline" size="sm" className="text-xs">
                  <Edit className="h-3 w-3 mr-1" />
                  Edit
                </Button>
              </div>
              {request.workflow_id && (
                <Badge variant="outline" className="text-xs">
                  <Workflow className="h-3 w-3 mr-1" />
                  Active
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  // List View Component
  const ListView = ({ requests }: { requests: CapExRequest[] }) => (
    <div className="space-y-3">
      {requests.map((request) => (
        <Card key={request.id} className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              {/* Request Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-4 w-4 text-blue-600" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {request.title}
                      </h3>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(request.status)}
                        <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${statusColors[request.status]}`}>
                          {request.status.replace('_', ' ')}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${priorityColors[request.priority]}`}>
                          {request.priority}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mb-1 line-clamp-1">
                      {request.description}
                    </p>
                    <div className="flex items-center space-x-3 text-xs text-gray-500">
                      <span className="flex items-center space-x-1">
                        <Building className="h-3 w-3" />
                        <span>{request.department}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>Submitted {new Date(request.submittedDate).toLocaleDateString()}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Amount and ROI */}
              <div className="flex items-center space-x-4 mr-4">
                <div className="text-right">
                  <div className="text-xs text-gray-600">Amount</div>
                  <div className="text-sm font-medium">{formatCurrency(request.amount)}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-600">Expected ROI</div>
                  <div className="text-sm font-medium text-green-600">{request.expectedROI}%</div>
                </div>
              </div>

              {/* Requestor & Timeline */}
              <div className="flex items-center space-x-4 mr-4">
                <div className="text-right">
                  <div className="text-xs text-gray-600">Requestor</div>
                  <div className="text-sm font-medium">{request.requestor}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-600">Timeline</div>
                  <div className="text-sm font-medium">{request.timeline}</div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-1">
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <Eye className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <Edit className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-red-600 hover:text-red-700">
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">CapEx Proposals</h1>
            <p className="text-gray-600 mt-2">Submit and manage capital expenditure proposals</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              size="sm"
              className="flex items-center space-x-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </Button>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Proposal
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white shadow-sm border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Proposals</p>
                  <p className="text-2xl font-bold text-gray-900">{filteredRequests.length}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-sm border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Under Review</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {filteredRequests.filter(r => r.status === 'under_review').length}
                  </p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-full">
                  <AlertCircle className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-sm border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-green-600">
                    {filteredRequests.filter(r => r.status === 'approved').length}
                  </p>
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
                  <p className="text-sm font-medium text-gray-600">Total Value</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {formatCurrency(filteredRequests.reduce((sum, r) => sum + r.amount, 0))}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <DollarSign className="h-6 w-6 text-purple-600" />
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
                  placeholder="Search proposals by name, description, or requestor..."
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
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="in_progress">In Progress</option>
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Departments</option>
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
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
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

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded-lg p-6 shadow-sm border text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
            <p className="text-sm text-gray-600">
              Loading CapEx proposals...
            </p>
          </div>
        )}

        {/* New Request Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">New CapEx Proposal</h2>
                    <p className="text-xs text-gray-600 mt-1">
                      Fill out the form below to submit a new capital expenditure proposal
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowForm(false)}
                    className="text-gray-400 hover:text-gray-600 h-6 w-6 p-0"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </Button>
                </div>
              </div>
              
              <div className="p-4">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Category - Budgeted/Unbudgeted */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Category*
                      </label>
                      <select
                        value={formData.category || 'unbudgeted'}
                        onChange={(e) => handleCategoryChange(e.target.value as 'budgeted' | 'unbudgeted')}
                        className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
                        required
                      >
                        <option value="unbudgeted">Unbudgeted</option>
                        <option value="budgeted">Budgeted</option>
                      </select>
                    </div>

                    {/* Proposal Name - Editable dropdown when Budgeted is selected */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Proposal Name*
                      </label>
                      {formData.category === 'budgeted' ? (
                        <select
                          value={formData.aop_project_id || ''}
                          onChange={(e) => handleAOPProjectChange(e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
                          required
                        >
                          <option value="">Select AOP Project</option>
                          {isLoadingAOP ? (
                            <option value="" disabled>Loading AOP projects...</option>
                          ) : aopProjects.length === 0 ? (
                            <option value="" disabled>No AOP projects available</option>
                          ) : (
                            aopProjects.map(project => (
                              <option key={project.id} value={project.id}>
                                {project.project_name} - {project.department}
                              </option>
                            ))
                          )}
                        </select>
                      ) : (
                        <Input
                          value={formData.project_name}
                          onChange={(e) => setFormData(prev => ({ ...prev, project_name: e.target.value }))}
                          placeholder="Enter proposal name"
                          required
                          className="h-8 text-xs"
                        />
                      )}
                    </div>

                    {/* Budget Available - Show when Budgeted is selected */}
                    {formData.category === 'budgeted' && formData.aop_project_id && (
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Budget Available
                        </label>
                        <Input
                          type="text"
                          value={(() => {
                            const selectedProject = aopProjects.find(p => p.id === formData.aop_project_id);
                            return selectedProject ? `$${selectedProject.budget_amount.toLocaleString()}` : '';
                          })()}
                          readOnly
                          className="h-8 text-xs bg-gray-50"
                        />
                      </div>
                    )}

                    {/* Budget Requested */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Budget Requested (USD)*
                      </label>
                      <Input
                        type="text"
                        value={formData.amount === 0 ? '' : formData.amount.toString()}
                        onChange={(e) => {
                          const value = e.target.value;
                          const cleanValue = value.replace(/[^0-9.,]/g, '');
                          const numValue = cleanValue === '' ? 0 : parseFloat(cleanValue.replace(/,/g, ''));
                          setFormData(prev => ({ ...prev, amount: isNaN(numValue) ? 0 : numValue }));
                        }}
                        placeholder="Enter budget amount (e.g., 100000)"
                        required
                        className="h-8 text-xs"
                      />
                    </div>

                    {/* ROI */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Expected ROI (%)
                      </label>
                      <Input
                        type="number"
                        value={formData.expected_roi ? formData.expected_roi.toString() : ''}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '') {
                            setFormData(prev => ({ ...prev, expected_roi: undefined }));
                          } else {
                            const numValue = parseFloat(value);
                            setFormData(prev => ({ ...prev, expected_roi: isNaN(numValue) ? undefined : numValue }));
                          }
                        }}
                        placeholder="e.g., 15"
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                  
                  {/* Description */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Description*
                    </label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe the proposal in detail"
                      rows={3}
                      required
                      className="text-xs"
                    />
                  </div>

                  {/* Justification */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Justification*
                    </label>
                    <Textarea
                      value={formData.business_case}
                      onChange={(e) => setFormData(prev => ({ ...prev, business_case: e.target.value }))}
                      placeholder="Explain the business case and benefits"
                      rows={4}
                      required
                      className="text-xs"
                    />
                  </div>

                  {/* Cost Details */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Cost Details
                    </label>
                    <Textarea
                      value={formData.cost_details ? JSON.stringify(formData.cost_details, null, 2) : ''}
                      onChange={(e) => {
                        try {
                          const parsed = e.target.value ? JSON.parse(e.target.value) : {};
                          setFormData(prev => ({ ...prev, cost_details: parsed }));
                        } catch (error) {
                          // Keep the raw text if JSON is invalid
                          setFormData(prev => ({ ...prev, cost_details: { raw_text: e.target.value } }));
                        }
                      }}
                      placeholder="Enter detailed cost breakdown (JSON format) or plain text"
                      rows={4}
                      className="text-xs"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Enter cost breakdown in JSON format or plain text
                    </p>
                  </div>

                  {/* Attachments */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Attachments
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                      <input
                        type="file"
                        multiple
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          const fileData = files.map(file => ({
                            name: file.name,
                            size: file.size,
                            type: file.type,
                            lastModified: file.lastModified
                          }));
                          setFormData(prev => ({ ...prev, attachments: fileData }));
                        }}
                        className="hidden"
                        id="file-upload"
                      />
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <div className="text-gray-600">
                          <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                          <p className="text-xs mt-2">Click to upload files or drag and drop</p>
                          <p className="text-xs text-gray-500">PDF, DOC, XLSX, JPG, PNG up to 25MB</p>
                        </div>
                      </label>
                    </div>
                    {formData.attachments && formData.attachments.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-600 mb-1">Selected files:</p>
                        <ul className="text-xs text-gray-500">
                          {formData.attachments.map((file, index) => (
                            <li key={index}>• {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-3 border-t border-gray-200">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowForm(false)}
                      className="h-8 px-3 text-xs"
                    >
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 text-xs">
                      Submit Proposal
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Requests View */}
        {!isLoading && (
          <>
            {viewMode === 'grid' ? (
              <GridView requests={filteredRequests} />
            ) : (
              <ListView requests={filteredRequests} />
            )}

            {/* Empty State */}
            {filteredRequests.length === 0 && !showForm && (
              <div className="bg-white rounded-lg p-6 shadow-sm border text-center">
                <FileText className="h-8 w-8 text-gray-400 mx-auto mb-3" />
                <h3 className="text-base font-medium text-gray-900 mb-2">No CapEx proposals found</h3>
                <p className="text-xs text-gray-600 mb-4">
                  {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || departmentFilter !== 'all'
                    ? 'Try adjusting your filters or search terms.'
                    : 'No data available from backend. Create your first CapEx proposal.'}
                </p>
                <Button 
                  onClick={() => setShowForm(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 text-xs"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Create Proposal
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
} 
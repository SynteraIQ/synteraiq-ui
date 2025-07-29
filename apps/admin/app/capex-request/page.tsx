'use client';

import { AOPProject, CapExProposalCreate, CapExRequest, RequestCapExProposalCreate } from '@/app/capex-request/types';
import { Badge, Card, CardContent, CardHeader, CardTitle, Button, Input } from '@synteraiq/ui-kit';



import { priorityColors, statusColors, statusIcons } from '@/app/capex-request/styles';
import {
  Activity,
  AlertCircle,
  Building,
  Calendar,
  CheckCircle,
  CheckSquare,
  Clock,
  DollarSign,
  Edit,
  Eye,
  FileText,
  Filter,
  Grid3X3,
  Layers,
  List,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Workflow,
  XCircle
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { getToken } from '../../lib/api';
import { CAPEX_REQUEST_STATUS } from './consts';
import { FormCreateProposal } from './FormCreateProposal';
import { env } from '@/config/env';
import { toast } from 'sonner';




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
    proposal_number: '',
    department: 'N/A', // Default since we removed department field
    amount: 0,
    description: '',
    aop_project_id: '',
    category: 'unbudgeted',  // Default to unbudgeted
    business_case: '',
    expected_roi: undefined,
    cost_details: '',
    attachments: []
  });


  // Fetch AOP projects for dropdown
  const fetchAOPProjects = async () => {
    try {
      setIsLoadingAOP(true);
      console.log('fetching AOP projects');
      // Get authentication token and fetch AOP projects from backend
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/capex/aop/projects-for-proposals`, {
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

  const updateFormData = (data: Partial<CapExProposalCreate>) => {
    setFormData(prev => ({ ...prev, ...data }));
  };

  // Load data from backend
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setApiError('');

        // Get authentication token and fetch CapEx proposals from backend
        const token = await getToken();
        const response = await fetch(`${env.API_URL}/capex/proposals/`, {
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
              proposal_number: proposal.proposal_number,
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

      const proposalData: RequestCapExProposalCreate = {
        project_name: formData.project_name,
        proposal_number: formData.proposal_number,
        department: 'N/A', // Default since we removed department field
        amount: formData.amount,
        description: formData.description,
        aop_project_id: formData.aop_project_id || undefined,
        category: formData.category || undefined,
        business_case: formData.business_case || undefined,
        expected_roi: formData.expected_roi,
        // parse the cost_details to a json object
        cost_details: { raw_text: formData.cost_details || '' },
        attachments: formData.attachments
      };


      const response = await fetch(`${env.API_URL}/capex/proposals/`, {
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
            proposal_number: '',
            department: 'N/A',
            amount: 0,
            description: '',
            aop_project_id: '',
            category: 'unbudgeted',
            business_case: '',
            expected_roi: undefined,
            cost_details: '',
            attachments: []
          });

          setShowForm(false);
          toast.success('Proposal submitted successfully!');
        } else {
          throw new Error(data.message || 'Failed to create proposal');
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create proposal');
      }
    } catch (error: any) {
      toast.error(`Error creating proposal`);
      console.error('Error creating CapEx request:', JSON.stringify(error, null, 2));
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
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${step.status === 'completed' ? 'bg-green-100' :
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
                className="px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                {Object.entries(CAPEX_REQUEST_STATUS).map(([key, value]) => (
                  <option key={key} value={key}>{value}</option>
                ))}
              </select>


              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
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
          <FormCreateProposal
            isLoadingAOP={isLoadingAOP}
            aopProjects={aopProjects}
            setShowForm={setShowForm}
            handleSubmit={handleSubmit}
            formData={formData}
            handleCategoryChange={handleCategoryChange}
            handleAOPProjectChange={handleAOPProjectChange}
            updateFormData={updateFormData}
          />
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
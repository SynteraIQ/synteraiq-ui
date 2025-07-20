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
  Layers
} from 'lucide-react';
import { ApiUtils } from '../../lib/api-utils';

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
  category?: string;
  risk_level?: 'low' | 'medium' | 'high' | 'critical';
  timeline_months?: number;
  start_date?: string;
  end_date?: string;
  business_case?: string;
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

// Backend enum values for project_type
const projectTypes = [
  { value: 'infrastructure', label: 'IT Infrastructure' },
  { value: 'software', label: 'Software & Licenses' },
  { value: 'equipment', label: 'Hardware & Equipment' },
  { value: 'building', label: 'Facilities & Real Estate' },
  { value: 'technology', label: 'Research & Development' },
  { value: 'other', label: 'Other' }
];

// Backend enum values for risk_level
const riskLevels = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' }
];

const departments = [
  'IT Infrastructure',
  'Software Engineering',
  'Security',
  'Facilities',
  'AI/ML',
  'Marketing',
  'Sales',
  'Operations',
  'Finance',
  'HR'
];

// Mock data for when API mode is off
const mockRequests: CapExRequest[] = [
  {
    id: '1',
    title: 'Cloud Infrastructure Upgrade',
    description: 'Upgrade to latest cloud infrastructure for improved performance and scalability',
    department: 'IT Infrastructure',
    requestor: 'John Smith',
    amount: 250000,
    priority: 'high',
    status: 'under_review',
    category: 'IT Infrastructure',
    justification: 'Current infrastructure is reaching capacity limits and needs upgrade for business growth',
    expectedROI: 15,
    timeline: '6 months',
    attachments: ['technical_specs.pdf', 'cost_analysis.xlsx'],
    submittedDate: '2024-01-15',
    lastUpdated: '2024-01-20',
    approvers: ['Sarah Johnson', 'Mike Chen'],
    comments: [
      {
        id: '1',
        user: 'Sarah Johnson',
        comment: 'Need more details on ROI calculation',
        date: '2024-01-18'
      }
    ]
  },
  {
    id: '2',
    title: 'AI/ML Platform Development',
    description: 'Develop internal AI/ML platform for data analytics and automation',
    department: 'AI/ML',
    requestor: 'Emily Davis',
    amount: 500000,
    priority: 'critical',
    status: 'approved',
    category: 'AI/ML',
    justification: 'Strategic initiative to improve data-driven decision making across the organization',
    expectedROI: 25,
    timeline: '12 months',
    attachments: ['ai_roadmap.pdf', 'market_analysis.pdf'],
    submittedDate: '2024-01-10',
    lastUpdated: '2024-01-15',
    approvers: ['David Wilson'],
    comments: []
  },
  {
    id: '3',
    title: 'Security System Enhancement',
    description: 'Implement advanced security monitoring and threat detection systems',
    department: 'Security',
    requestor: 'Alex Thompson',
    amount: 150000,
    priority: 'high',
    status: 'submitted',
    category: 'Security',
    justification: 'Enhance security posture to protect against emerging cyber threats',
    expectedROI: 10,
    timeline: '4 months',
    attachments: ['security_assessment.pdf'],
    submittedDate: '2024-01-22',
    lastUpdated: '2024-01-22',
    approvers: [],
    comments: []
  }
];

export default function CapExRequestPage() {
  const [requests, setRequests] = useState<CapExRequest[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isLoading, setIsLoading] = useState(true);
  const [isApiMode, setIsApiMode] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string>('');
  const [aopProjects, setAopProjects] = useState<AOPProject[]>([]);
  const [isLoadingAOP, setIsLoadingAOP] = useState(false);
  const [formData, setFormData] = useState<CapExProposalCreate>({
    project_name: '',
    department: '',
    amount: 0,
    description: '',
    aop_project_id: '',
    project_type: undefined,
    category: '',
    risk_level: 'medium',
    timeline_months: undefined,
    start_date: '',
    end_date: '',
    business_case: ''
  });

  // Check API mode on component mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('api_mode');
      const apiMode = stored ? stored === 'true' : true;
      setIsApiMode(apiMode);
    }
  }, []);

  // Fetch AOP projects for dropdown
  const fetchAOPProjects = async () => {
    if (!isApiMode) return;
    
    try {
      setIsLoadingAOP(true);
      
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

      // Fetch AOP projects from backend
      const response = await fetch(`${ApiUtils.getBaseUrl()}/capex/aop/projects?is_active=true&page_size=100`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.projects) {
          setAopProjects(data.projects);
        }
      }
    } catch (error) {
      console.error('Error fetching AOP projects:', error);
    } finally {
      setIsLoadingAOP(false);
    }
  };

  // Load AOP projects when component mounts
  useEffect(() => {
    fetchAOPProjects();
  }, [isApiMode]);

  // Load data based on API mode
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setApiError('');

        // Test API connectivity first
        const apiTest = await ApiUtils.testApiConnection();
        if (!apiTest.success) {
          setIsApiMode(false);
          setRequests(mockRequests);
          setApiError(`API not available: ${apiTest.error}`);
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

        // Fetch CapEx proposals from backend
        const response = await fetch(`${ApiUtils.getBaseUrl()}/capex/proposals/`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.proposals) {
            // Transform backend data to frontend format
            const transformedRequests = data.proposals.map((proposal: any) => ({
              id: proposal.id,
              title: proposal.project_name,
              description: proposal.description || '',
              department: proposal.department,
              requestor: 'Current User', // Backend doesn't provide requestor name
              amount: proposal.amount,
              priority: proposal.risk_level === 'high' ? 'high' : 
                       proposal.risk_level === 'critical' ? 'critical' : 
                       proposal.risk_level === 'low' ? 'low' : 'medium',
              status: proposal.approval_status,
              category: proposal.project_type || 'Other',
              justification: proposal.business_case || '',
              expectedROI: 15, // Default value as backend doesn't provide this
              timeline: proposal.timeline_months ? `${proposal.timeline_months} months` : 'Not specified',
              attachments: [],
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
            setRequests(transformedRequests);
          } else {
            setRequests([]);
          }
        } else {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to fetch proposals');
        }
      } catch (error: any) {
        console.error('Error loading CapEx requests:', error);
        setApiError(error.message || 'Failed to load data');
        setRequests(mockRequests);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [isApiMode]);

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

      if (!isApiMode) {
        // Mock mode - add to local state
        const newRequest: CapExRequest = {
          id: Date.now().toString(),
          title: formData.project_name,
          description: formData.description || '',
          department: formData.department,
          requestor: 'Current User',
          amount: formData.amount,
          priority: formData.risk_level as CapExRequest['priority'],
          status: 'draft',
          category: formData.category || '',
          justification: formData.business_case || '',
          expectedROI: 15, // Default value
          timeline: formData.timeline_months ? `${formData.timeline_months} months` : 'Not specified',
          attachments: [],
          submittedDate: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
          approvers: [],
          comments: []
        };

        setRequests(prev => [newRequest, ...prev]);
        setShowForm(false);
        setFormData({
          project_name: '',
          department: '',
          amount: 0,
          description: '',
          aop_project_id: '',
          project_type: undefined,
          category: '',
          risk_level: 'medium',
          timeline_months: undefined,
          start_date: '',
          end_date: '',
          business_case: ''
        });
        return;
      }

      // API mode - create via backend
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

      // Form data already matches backend schema - no transformation needed
      const proposalData: CapExProposalCreate = {
        project_name: formData.project_name,
        department: formData.department,
        amount: formData.amount,
        description: formData.description,
        aop_project_id: formData.aop_project_id || undefined,
        project_type: formData.project_type,
        category: formData.category || undefined,
        risk_level: formData.risk_level,
        timeline_months: formData.timeline_months,
        start_date: formData.start_date || undefined,
        end_date: formData.end_date || undefined,
        business_case: formData.business_case || undefined
      };

      const response = await fetch(`${ApiUtils.getBaseUrl()}/capex/proposals/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(proposalData)
      });

      if (response.ok) {
        const data = await response.json();
        
        if (data.success) {
          // Transform the created proposal to frontend format
          const newRequest: CapExRequest = {
            id: data.proposal.id,
            title: data.proposal.project_name,
            description: data.proposal.description || '',
            department: data.proposal.department,
            requestor: 'Current User',
            amount: data.proposal.amount,
            priority: data.proposal.risk_level === 'high' ? 'high' : 
                     data.proposal.risk_level === 'critical' ? 'critical' : 
                     data.proposal.risk_level === 'low' ? 'low' : 'medium',
            status: data.proposal.approval_status,
            category: data.proposal.project_type || 'Other',
            justification: data.proposal.business_case || '',
            expectedROI: 15,
            timeline: data.proposal.timeline_months ? `${data.proposal.timeline_months} months` : 'Not specified',
            attachments: [],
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

          setRequests(prev => [newRequest, ...prev]);
          setShowForm(false);
          setFormData({
            project_name: '',
            department: '',
            amount: 0,
            description: '',
            aop_project_id: '',
            project_type: undefined,
            category: '',
            risk_level: 'medium',
            timeline_months: undefined,
            start_date: '',
            end_date: '',
            business_case: ''
          });

          // Show success message
          alert(`CapEx proposal created successfully! Workflow ID: ${data.workflow?.workflow_id}`);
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
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {requests.map((request) => (
        <Card key={request.id} className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-sm font-semibold text-gray-900 mb-1">
                  {request.title}
                </CardTitle>
                <p className="text-xs text-gray-600 line-clamp-2">
                  {request.description}
                </p>
              </div>
              <Button variant="ghost" size="sm" className="text-gray-400 hover:text-gray-600 h-6 w-6 p-0">
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="pt-0 space-y-3">
            {/* Status and Priority */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {getStatusIcon(request.status)}
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[request.status]}`}>
                  {request.status.replace('_', ' ')}
                </span>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[request.priority]}`}>
                {request.priority}
              </span>
            </div>

            {/* Amount and ROI */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Amount</span>
                <span className="font-medium">{formatCurrency(request.amount)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Expected ROI</span>
                <span className="font-medium text-green-600">{request.expectedROI}%</span>
              </div>
            </div>

            {/* Request Details */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Department</span>
                <span className="font-medium">{request.department}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Requestor</span>
                <span className="font-medium">{request.requestor}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Timeline</span>
                <span className="font-medium">{request.timeline}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <div className="flex items-center space-x-2 text-xs text-gray-500">
                <Calendar className="h-3 w-3" />
                <span>Submitted {new Date(request.submittedDate).toLocaleDateString()}</span>
              </div>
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

            {/* Workflow Status */}
            {request.workflow_id && (
              <div className="pt-2 border-t border-gray-100">
                <WorkflowStatus request={request} />
              </div>
            )}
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
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            CapEx Proposals
          </h1>
          <p className="text-sm text-gray-600">
            Submit and manage capital expenditure proposals
          </p>
          {/* API Mode Indicator */}
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs text-gray-500">Mode:</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              isApiMode ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
            }`}>
              {isApiMode ? 'API Mode' : 'Mock Mode'}
            </span>
            {apiError && (
              <span className="text-xs text-red-600">
                {apiError}
              </span>
            )}
          </div>
        </div>

        {/* Action Bar */}
        <div className="bg-white rounded-lg p-3 shadow-sm border mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-900">Proposal Management</h2>
                <p className="text-xs text-gray-600">Create and track capital expenditure requests</p>
              </div>
            </div>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 text-xs"
            >
              <Plus className="h-3 w-3 mr-1" />
              New Proposal
            </Button>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg p-3 shadow-sm border mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 flex-1">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-gray-400" />
                <Input
                  placeholder="Search proposals..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 h-8 text-xs"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="in_progress">In Progress</option>
              </select>

              {/* Priority Filter */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>

              {/* Department Filter */}
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            {/* View Toggle */}
            <div className="flex items-center space-x-2 ml-3">
              <span className="text-xs font-medium text-gray-700">View:</span>
              <div className="flex bg-gray-100 rounded-lg p-0.5">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className={`h-6 px-2 text-xs ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  <Grid3X3 className="h-3 w-3" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={`h-6 px-2 text-xs ${viewMode === 'list' ? 'bg-white shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  <List className="h-3 w-3" />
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
              {isApiMode ? 'Loading from backend...' : 'Loading mock data...'}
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
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Proposal Title*
                      </label>
                      <Input
                        value={formData.project_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, project_name: e.target.value }))}
                        placeholder="Enter proposal title"
                        required
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Department*
                      </label>
                      <select
                        value={formData.department}
                        onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                        className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
                        required
                      >
                        <option value="">Select Department</option>
                        {departments.map(dept => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Amount (USD)*
                      </label>
                      <Input
                        type="text"
                        value={formData.amount === 0 ? '' : formData.amount.toString()}
                        onChange={(e) => {
                          const value = e.target.value;
                          // Allow only numbers, decimal points, and commas
                          const cleanValue = value.replace(/[^0-9.,]/g, '');
                          const numValue = cleanValue === '' ? 0 : parseFloat(cleanValue.replace(/,/g, ''));
                          setFormData(prev => ({ ...prev, amount: isNaN(numValue) ? 0 : numValue }));
                        }}
                        placeholder="Enter amount (e.g., 100000)"
                        required
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Project Type
                      </label>
                      <select
                        value={formData.project_type || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, project_type: e.target.value as CapExProposalCreate['project_type'] }))}
                        className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
                        required
                      >
                        <option value="">Select Project Type</option>
                        {projectTypes.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Risk Level
                      </label>
                      <select
                        value={formData.risk_level}
                        onChange={(e) => setFormData(prev => ({ ...prev, risk_level: e.target.value as CapExProposalCreate['risk_level'] }))}
                        className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
                        required
                      >
                        {riskLevels.map(level => (
                          <option key={level.value} value={level.value}>{level.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Timeline (Months)
                      </label>
                      <Input
                        type="number"
                        value={formData.timeline_months?.toString() || ''}
                        onChange={(e) => {
                          const value = e.target.value;
                          const numValue = value === '' ? undefined : parseInt(value);
                          setFormData(prev => ({ ...prev, timeline_months: isNaN(numValue) ? undefined : numValue }));
                        }}
                        placeholder="e.g., 6"
                        className="h-8 text-xs"
                      />
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Category
                      </label>
                      <Input
                        value={formData.category}
                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                        placeholder="Enter category"
                        className="h-8 text-xs"
                      />
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        AOP Project (Optional)
                      </label>
                      <select
                        value={formData.aop_project_id || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, aop_project_id: e.target.value || undefined }))}
                        className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
                      >
                        <option value="">Select AOP Project (Optional)</option>
                        {isLoadingAOP ? (
                          <option value="" disabled>Loading AOP projects...</option>
                        ) : aopProjects.length === 0 ? (
                          <option value="" disabled>No AOP projects available</option>
                        ) : (
                          aopProjects.map(project => (
                            <option key={project.id} value={project.id}>
                              {project.project_name} - {project.department} (${project.budget_amount.toLocaleString()})
                            </option>
                          ))
                        )}
                      </select>
                      {aopProjects.length > 0 && (
                        <p className="text-xs text-gray-500 mt-1">
                          {aopProjects.length} AOP projects available
                        </p>
                      )}
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Start Date (Optional)
                      </label>
                      <Input
                        type="date"
                        value={formData.start_date}
                        onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                        className="h-8 text-xs"
                      />
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        End Date (Optional)
                      </label>
                      <Input
                        type="date"
                        value={formData.end_date}
                        onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                  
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
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Business Justification*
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
                    : isApiMode 
                      ? 'No data available from backend. Create your first CapEx proposal.'
                      : 'Get started by creating your first CapEx proposal.'}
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
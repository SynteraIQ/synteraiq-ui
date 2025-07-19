'use client';

import { useState, useEffect } from 'react';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { Input } from '@ui/input';
import { Textarea } from '@ui/textarea';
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
  FileSpreadsheet
} from 'lucide-react';
import { ApiUtils } from '../../lib/api-utils';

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

const categories = [
  'IT Infrastructure',
  'Software & Licenses',
  'Hardware & Equipment',
  'Facilities & Real Estate',
  'Research & Development',
  'Marketing & Sales',
  'Operations',
  'Security',
  'AI/ML',
  'Other'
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
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: '',
    amount: '',
    priority: 'medium' as CapExRequest['priority'],
    category: '',
    justification: '',
    expectedROI: '',
    timeline: ''
  });

  // Check API mode on component mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('api_mode');
      const apiMode = stored ? stored === 'true' : true;
      setIsApiMode(apiMode);
    }
  }, []);

  // Load data based on API mode
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setApiError('');

      if (isApiMode) {
        // API mode is ON - try to fetch from backend
        try {
          // Simulate API call to backend
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // For now, we'll simulate an empty response from backend
          // In a real implementation, this would be an actual API call
          const response = await fetch('/api/capex-requests', {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          if (response.ok) {
            const data = await response.json();
            setRequests(data.requests || []);
          } else {
            // Backend returned an error or no data
            setRequests([]);
            setApiError('No data available from backend');
          }
        } catch (error) {
          // Network error or backend unavailable
          setRequests([]);
          setApiError('Unable to connect to backend');
          console.error('Error fetching CapEx requests:', error);
        }
      } else {
        // API mode is OFF - use mock data
        try {
          await new Promise(resolve => setTimeout(resolve, 1000));
          setRequests(mockRequests);
        } catch (error) {
          console.error('Error loading mock data:', error);
          setRequests([]);
        }
      }
      
      setIsLoading(false);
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
    
    const newRequest: CapExRequest = {
      id: Date.now().toString(),
      title: formData.title,
      description: formData.description,
      department: formData.department,
      requestor: 'Current User', // This would come from auth context
      amount: parseFloat(formData.amount),
      priority: formData.priority,
      status: 'submitted',
      category: formData.category,
      justification: formData.justification,
      expectedROI: parseFloat(formData.expectedROI),
      timeline: formData.timeline,
      attachments: [],
      submittedDate: new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString().split('T')[0],
      approvers: [],
      comments: []
    };

    if (isApiMode) {
      // In API mode, submit to backend
      try {
        const response = await fetch('/api/capex-requests', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newRequest),
        });

        if (response.ok) {
          // Refresh data from backend
          const data = await response.json();
          setRequests(prev => [newRequest, ...prev]);
        } else {
          console.error('Failed to submit request to backend');
        }
      } catch (error) {
        console.error('Error submitting request:', error);
      }
    } else {
      // In mock mode, add to local state
      setRequests(prev => [newRequest, ...prev]);
    }

    setShowForm(false);
    setFormData({
      title: '',
      description: '',
      department: '',
      amount: '',
      priority: 'medium',
      category: '',
      justification: '',
      expectedROI: '',
      timeline: ''
    });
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
    return <Icon className="h-4 w-4" />;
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
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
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
                        type="number"
                        value={formData.amount}
                        onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                        placeholder="Enter amount"
                        required
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Priority*
                      </label>
                      <select
                        value={formData.priority}
                        onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as CapExRequest['priority'] }))}
                        className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
                        required
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Category*
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Expected ROI (%)
                      </label>
                      <Input
                        type="number"
                        value={formData.expectedROI}
                        onChange={(e) => setFormData(prev => ({ ...prev, expectedROI: e.target.value }))}
                        placeholder="Enter expected ROI"
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Timeline*
                      </label>
                      <Input
                        value={formData.timeline}
                        onChange={(e) => setFormData(prev => ({ ...prev, timeline: e.target.value }))}
                        placeholder="e.g., 6 months, 1 year"
                        required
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
                      value={formData.justification}
                      onChange={(e) => setFormData(prev => ({ ...prev, justification: e.target.value }))}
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
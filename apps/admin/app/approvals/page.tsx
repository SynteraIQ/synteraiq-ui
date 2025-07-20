'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { Input } from '@ui/input';
import { Badge } from '@ui/badge';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle, 
  Filter,
  Search,
  Calendar,
  User,
  Building,
  DollarSign,
  Eye,
  CheckSquare,
  X,
  RefreshCw,
  Download,
  MoreHorizontal,
  ArrowRight,
  ArrowLeft,
  Users,
  FileText,
  Timer,
  TrendingUp,
  AlertTriangle,
  Info,
  ThumbsUp,
  ThumbsDown,
  History,
  Settings,
  Bell,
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
  List,
  Plus,
  Edit,
  Trash2,
  Copy,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  MinusCircle,
  XCircle as XCircleIcon
} from 'lucide-react';
import { ApiUtils } from '@/lib/api-utils';
import { Textarea } from '@ui/textarea';

// Types
interface ApprovalRequest {
  id: string;
  workflow_id: string;
  proposal_name: string;
  department: string;
  amount: number;
  requester_name: string;
  requester_email: string;
  request_date: string;
  due_date?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  description?: string;
  attachments?: Array<{
    name: string;
    url: string;
    size: number;
  }>;
  comments?: Array<{
    user: string;
    comment: string;
    timestamp: string;
  }>;
  approval_level: string;
  current_step: number;
  total_steps: number;
  approvers?: Array<{
    name: string;
    role: string;
  }>;
}

interface ApprovalStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  expired: number;
  my_pending: number;
  avg_response_time: number;
}

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [stats, setStats] = useState<ApprovalStats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    expired: 0,
    my_pending: 0,
    avg_response_time: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRequest | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [comment, setComment] = useState('');
  const [showActionDialog, setShowActionDialog] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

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
      const token = tokenData.token; // Changed from tokenData.access_token to tokenData.token
      
      console.log('Token received:', token ? 'Yes' : 'No');
      console.log('Token length:', token ? token.length : 0);
      console.log('Token preview:', token ? token.substring(0, 50) + '...' : 'No token');

      // Wait a moment to ensure token is ready
      await new Promise(resolve => setTimeout(resolve, 100));

      // Fetch approval requests from backend
      const approvalsResponse = await fetch(`http://localhost:5001/approvals/requests?page=1&page_size=50`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Approvals response status:', approvalsResponse.status);
      console.log('Approvals response ok:', approvalsResponse.ok);
      console.log('Approvals response headers:', Object.fromEntries(approvalsResponse.headers.entries()));

      if (approvalsResponse.ok) {
        const approvalsData = await approvalsResponse.json();
        console.log('Approvals data received:', approvalsData);
        console.log('Number of approvals:', approvalsData ? approvalsData.length : 0);
        if (approvalsData && approvalsData.length > 0) {
          console.log('First approval ID:', approvalsData[0].id);
        }
        
        // Transform backend data to match frontend expectations
        const transformedApprovals = (approvalsData || []).map((approval: any) => {
          // Clean up approval level display
          const approvalLevel = approval.approval_level || 'Unknown';
          const cleanApprovalLevel = approvalLevel.replace('ApprovalLevel.', '').replace('_', ' ');
          
          // Clean up approvers
          const cleanApprovers = (approval.approvers || []).map((approver: any) => ({
            name: approver.name || 'Unknown Approver',
            role: (approver.role || 'Unknown').replace('ApprovalLevel.', '').replace('_', ' ')
          }));
          
          // Clean up requester name
          const requesterName = approval.requester_name || 'Unknown User';
          const cleanRequesterName = requesterName.startsWith('User ') 
            ? requesterName.replace('User ', 'User #') 
            : requesterName;
          
          return {
            id: approval.id,
            workflow_id: approval.workflow_id,
            proposal_name: approval.proposal_name || 'Untitled Request',
            department: approval.department || 'Unknown Department',
            amount: approval.amount || 0,
            requester_name: cleanRequesterName,
            requester_email: approval.requester_email || 'unknown@example.com',
            request_date: approval.request_date || new Date().toISOString(),
            due_date: approval.due_date,
            priority: approval.priority || 'medium', // Backend doesn't provide priority, default to medium
            status: approval.status || 'pending',
            description: approval.description || 'No description provided',
            approval_level: cleanApprovalLevel,
            current_step: approval.current_step || 1,
            total_steps: approval.total_steps || 1,
            approvers: cleanApprovers,
            attachments: approval.attachments || [],
            comments: approval.comments || []
          };
        });
        
        setApprovals(transformedApprovals);
        console.log('Transformed approvals:', transformedApprovals);
        if (transformedApprovals.length > 0) {
          console.log('First transformed approval:', transformedApprovals[0]);
        }
      } else {
        const errorText = await approvalsResponse.text();
        console.error('Approvals API error:', errorText);
        console.error('Approvals response status:', approvalsResponse.status);
        // Fallback to mock data if backend fails
        console.warn('Backend API failed, using mock data');
        setApprovals(generateMockApprovals());
      }

      // Wait a moment before making the next request
      await new Promise(resolve => setTimeout(resolve, 100));

      // Fetch approval stats from backend
      const statsResponse = await fetch(`http://localhost:5001/approvals/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Stats response status:', statsResponse.status);
      console.log('Stats response ok:', statsResponse.ok);

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        console.log('Stats data received:', statsData);
        setStats(statsData);
      } else {
        const errorText = await statsResponse.text();
        console.error('Stats API error:', errorText);
        // Fallback to mock stats if backend fails
        console.warn('Backend stats API failed, using mock data');
        setStats(generateMockStats());
      }

    } catch (error) {
      console.error('Error fetching approvals data:', error);
      // Use mock data on error
      setApprovals(generateMockApprovals());
      setStats(generateMockStats());
    } finally {
      setLoading(false);
    }
  };

  const generateMockApprovals = (): ApprovalRequest[] => {
    return [
      {
        id: '1',
        workflow_id: 'wf-001',
        proposal_name: 'New Office Building Project',
        department: 'Facilities',
        amount: 2500000,
        requester_name: 'John Smith',
        requester_email: 'john.smith@company.com',
        request_date: '2024-01-15T10:30:00Z',
        due_date: '2024-01-22T17:00:00Z',
        priority: 'high',
        status: 'pending',
        description: 'Construction of new office building with modern amenities',
        approval_level: 'Director',
        current_step: 2,
        total_steps: 3,
        approvers: [
          { name: 'Finance Director', role: 'Approver' },
          { name: 'IT Director', role: 'Approver' },
          { name: 'CEO', role: 'Final Approver' }
        ],
        attachments: [
          { name: 'project_proposal.pdf', url: '#', size: 2048576 },
          { name: 'budget_breakdown.xlsx', url: '#', size: 512000 }
        ],
        comments: [
          { user: 'Finance Team', comment: 'Budget looks reasonable', timestamp: '2024-01-16T14:20:00Z' }
        ]
      },
      {
        id: '2',
        workflow_id: 'wf-002',
        proposal_name: 'IT Infrastructure Upgrade',
        department: 'IT',
        amount: 850000,
        requester_name: 'Sarah Johnson',
        requester_email: 'sarah.johnson@company.com',
        request_date: '2024-01-14T09:15:00Z',
        due_date: '2024-01-21T17:00:00Z',
        priority: 'medium',
        status: 'approved',
        description: 'Upgrade server infrastructure and network equipment',
        approval_level: 'Manager',
        current_step: 3,
        total_steps: 3,
        approvers: [
          { name: 'IT Director', role: 'Approver' },
          { name: 'CEO', role: 'Final Approver' }
        ],
        attachments: [
          { name: 'technical_specs.pdf', url: '#', size: 1536000 }
        ],
        comments: [
          { user: 'IT Director', comment: 'Approved - critical for security', timestamp: '2024-01-17T11:45:00Z' }
        ]
      },
      {
        id: '3',
        workflow_id: 'wf-003',
        proposal_name: 'Marketing Campaign Launch',
        department: 'Marketing',
        amount: 320000,
        requester_name: 'Mike Davis',
        requester_email: 'mike.davis@company.com',
        request_date: '2024-01-13T16:45:00Z',
        due_date: '2024-01-20T17:00:00Z',
        priority: 'urgent',
        status: 'pending',
        description: 'Q1 marketing campaign for new product launch',
        approval_level: 'VP',
        current_step: 1,
        total_steps: 2,
        approvers: [
          { name: 'VP', role: 'Approver' },
          { name: 'CEO', role: 'Final Approver' }
        ],
        attachments: [
          { name: 'campaign_brief.pdf', url: '#', size: 1024000 },
          { name: 'media_plan.xlsx', url: '#', size: 256000 }
        ]
      },
      {
        id: '4',
        workflow_id: 'wf-004',
        proposal_name: 'Employee Training Program',
        department: 'HR',
        amount: 125000,
        requester_name: 'Lisa Chen',
        requester_email: 'lisa.chen@company.com',
        request_date: '2024-01-12T13:20:00Z',
        due_date: '2024-01-19T17:00:00Z',
        priority: 'low',
        status: 'rejected',
        description: 'Comprehensive training program for new employees',
        approval_level: 'Manager',
        current_step: 2,
        total_steps: 2,
        approvers: [
          { name: 'HR Director', role: 'Approver' },
          { name: 'CEO', role: 'Final Approver' }
        ],
        attachments: [
          { name: 'training_proposal.pdf', url: '#', size: 768000 }
        ],
        comments: [
          { user: 'HR Director', comment: 'Rejected - budget constraints', timestamp: '2024-01-18T15:30:00Z' }
        ]
      },
      {
        id: '5',
        workflow_id: 'wf-005',
        proposal_name: 'Research & Development Lab',
        department: 'R&D',
        amount: 1800000,
        requester_name: 'Dr. Robert Wilson',
        requester_email: 'robert.wilson@company.com',
        request_date: '2024-01-11T11:00:00Z',
        due_date: '2024-01-18T17:00:00Z',
        priority: 'high',
        status: 'expired',
        description: 'New R&D laboratory for product development',
        approval_level: 'CEO',
        current_step: 1,
        total_steps: 4,
        approvers: [
          { name: 'CEO', role: 'Approver' },
          { name: 'Board of Directors', role: 'Final Approver' }
        ],
        attachments: [
          { name: 'lab_design.pdf', url: '#', size: 3072000 },
          { name: 'equipment_list.xlsx', url: '#', size: 384000 }
        ]
      }
    ];
  };

  const generateMockStats = (): ApprovalStats => {
    return {
      total: 5,
      pending: 2,
      approved: 1,
      rejected: 1,
      expired: 1,
      my_pending: 1,
      avg_response_time: 2.5
    };
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'expired':
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'expired':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount === 0) {
      return 'Not specified';
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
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

  const handleApprove = async (approvalId: string) => {
    console.log('handleApprove called with ID:', approvalId);
    console.log('Available approvals:', approvals.map(a => ({ id: a.id, name: a.proposal_name })));
    setActionType('approve');
    setSelectedApproval(approvals.find(a => a.id === approvalId) || null);
    console.log('Selected approval:', approvals.find(a => a.id === approvalId));
    setShowActionDialog(true);
  };

  const handleReject = async (approvalId: string) => {
    console.log('handleReject called with ID:', approvalId);
    setActionType('reject');
    setSelectedApproval(approvals.find(a => a.id === approvalId) || null);
    setShowActionDialog(true);
  };

  const handleSubmitAction = async () => {
    if (!selectedApproval) return;

    console.log('handleSubmitAction - selectedApproval:', selectedApproval);
    console.log('selectedApproval.id:', selectedApproval.id);

    setActionLoading(true);
    try {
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
      
      console.log('Action token received:', token ? 'Yes' : 'No');
      console.log('Action token length:', token ? token.length : 0);

      // Submit approval decision to backend
      const endpoint = actionType === 'approve' ? 'approve' : 'reject';
      const url = `http://localhost:5001/approvals/requests/${selectedApproval.id}/${endpoint}`;
      
      console.log('Making request to:', url);
      console.log('Action type:', actionType);
      console.log('Request body:', { comments: comment });

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          comments: comment
        })
      });

      console.log('Action response status:', response.status);
      console.log('Action response ok:', response.ok);

      if (response.ok) {
        const result = await response.json();
        console.log(`${actionType} successful:`, result);
        
        // Refresh data
        await fetchData();
        
        // Close dialog and reset
        setShowActionDialog(false);
        setComment('');
        setSelectedApproval(null);
        
        // Show success message (you can implement a toast notification here)
        alert(`Request ${actionType}d successfully!`);
      } else {
        const errorText = await response.text();
        console.error('Action API error:', errorText);
        const errorData = await response.json().catch(() => ({ detail: errorText }));
        throw new Error(errorData.detail || `Failed to ${actionType} request`);
      }

    } catch (error) {
      console.error(`Error ${actionType}ing request:`, error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Failed to ${actionType} request: ${errorMessage}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelAction = () => {
    setShowActionDialog(false);
    setComment('');
    setSelectedApproval(null);
  };

  const filteredApprovals = approvals.filter(approval => {
    const matchesSearch = approval.proposal_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         approval.requester_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         approval.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || approval.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || approval.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg animate-pulse"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg animate-pulse"></div>
            ))}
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
            <h1 className="text-3xl font-bold text-gray-900">Approvals</h1>
            <p className="text-gray-600 mt-2">Manage and review approval requests</p>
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
                  <p className="text-sm font-medium text-gray-600">Total Requests</p>
                  <p className="text-2xl font-bold text-gray-900">{approvals.length}</p>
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
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {approvals.filter(a => a.status === 'pending').length}
                  </p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-full">
                  <Clock className="h-6 w-6 text-yellow-600" />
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
                    {approvals.filter(a => a.status === 'approved').length}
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
                    {formatCurrency(approvals.reduce((sum, a) => sum + a.amount, 0))}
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
                  placeholder="Search approvals by name, requester, or department..."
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
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="expired">Expired</option>
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Priority</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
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

        {/* Approvals List */}
        {viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredApprovals.map((approval) => (
              <Card key={approval.id} className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  {/* Header with Icon and Status */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(approval.status)}
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(approval.status)}`}>
                          {approval.status}
                        </span>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(approval.priority)}`}>
                      {approval.priority}
                    </span>
                  </div>

                  {/* Title and Description */}
                  <h3 className="text-sm font-semibold text-gray-900 mb-2 line-clamp-2">
                    {approval.proposal_name}
                  </h3>
                  <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                    {approval.description || `${approval.approval_level} • Step ${approval.current_step}/${approval.total_steps}`}
                  </p>

                  {/* Key Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Department</span>
                      <span className="font-medium">{approval.department}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Amount</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(approval.amount)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Requester</span>
                      <span className="font-medium">{approval.requester_name}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium text-blue-600">Step {approval.current_step}/{approval.total_steps}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center space-x-2">
                      {approval.status === 'pending' && (
                        <>
                          <Button
                            onClick={() => handleApprove(approval.id)}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white text-xs px-2 py-1"
                          >
                            <CheckSquare className="h-3 w-3 mr-1" />
                            Approve
                          </Button>
                          <Button
                            onClick={() => handleReject(approval.id)}
                            size="sm"
                            variant="outline"
                            className="border-red-300 text-red-600 hover:bg-red-50 text-xs px-2 py-1"
                          >
                            <X className="h-3 w-3 mr-1" />
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                    <Button
                      onClick={() => setSelectedApproval(approval)}
                      variant="outline"
                      size="sm"
                      className="text-xs px-2 py-1"
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredApprovals.map((approval) => (
              <Card key={approval.id} className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    {/* Approval Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FileText className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="text-sm font-semibold text-gray-900 truncate">
                              {approval.proposal_name}
                            </h3>
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(approval.status)}
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(approval.status)}`}>
                                {approval.status}
                              </span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(approval.priority)}`}>
                                {approval.priority}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                            {approval.description || `${approval.approval_level} • Step ${approval.current_step}/${approval.total_steps}`}
                          </p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span className="flex items-center space-x-1">
                              <Building className="h-3 w-3" />
                              <span>{approval.department}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <User className="h-3 w-3" />
                              <span>{approval.requester_name}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <Calendar className="h-3 w-3" />
                              <span>{formatDate(approval.request_date)}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Amount and Progress */}
                    <div className="flex items-center space-x-6 mr-6">
                      <div className="text-right">
                        <div className="text-xs text-gray-600">Amount</div>
                        <div className="text-sm font-semibold text-gray-900">{formatCurrency(approval.amount)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-600">Progress</div>
                        <div className="text-sm font-semibold text-blue-600">Step {approval.current_step}/{approval.total_steps}</div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2">
                      {approval.status === 'pending' && (
                        <>
                          <Button
                            onClick={() => handleApprove(approval.id)}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 text-xs"
                          >
                            <CheckSquare className="h-3 w-3 mr-1" />
                            Approve
                          </Button>
                          <Button
                            onClick={() => handleReject(approval.id)}
                            size="sm"
                            variant="outline"
                            className="border-red-300 text-red-600 hover:bg-red-50 px-3 py-1 text-xs"
                          >
                            <X className="h-3 w-3 mr-1" />
                            Reject
                          </Button>
                        </>
                      )}
                      <Button
                        onClick={() => setSelectedApproval(approval)}
                        variant="outline"
                        size="sm"
                        className="px-3 py-1 text-xs"
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {filteredApprovals.length === 0 && !loading && (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No approval requests found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'No approval requests are currently pending.'
              }
            </p>
          </div>
        )}

        {/* Approval Details Modal */}
        {selectedApproval && (
          <div className="fixed inset-0 bg-gray-100 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">Approval Details</h2>
                  <Button
                    onClick={() => setSelectedApproval(null)}
                    variant="ghost"
                    size="sm"
                  >
                    <XCircleIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="space-y-6">
                  {/* Header Info */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      {selectedApproval.proposal_name}
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <span className="text-gray-600">Department:</span>
                        <p className="font-medium">{selectedApproval.department}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Amount:</span>
                        <p className="font-medium">{formatCurrency(selectedApproval.amount)}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Status:</span>
                        <Badge className={`${getStatusColor(selectedApproval.status)}`}>
                          {selectedApproval.status}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-gray-600">Priority:</span>
                        <Badge className={`${getPriorityColor(selectedApproval.priority)}`}>
                          {selectedApproval.priority}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  {selectedApproval.description && (
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-2">Description</h4>
                      <p className="text-gray-700">{selectedApproval.description}</p>
                    </div>
                  )}

                  {/* Requester Info */}
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-3">Requester Information</h4>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-gray-600">Name:</span>
                          <p className="font-medium">{selectedApproval.requester_name}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Email:</span>
                          <p className="font-medium">{selectedApproval.requester_email}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Request Date:</span>
                          <p className="font-medium">{formatDate(selectedApproval.request_date)}</p>
                        </div>
                        {selectedApproval.due_date && (
                          <div>
                            <span className="text-gray-600">Due Date:</span>
                            <p className="font-medium">{formatDate(selectedApproval.due_date)}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Attachments */}
                  {selectedApproval.attachments && selectedApproval.attachments.length > 0 && (
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-3">Attachments</h4>
                      <div className="space-y-2">
                        {selectedApproval.attachments.map((attachment, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <File className="h-4 w-4 text-gray-400" />
                              <span className="text-sm font-medium">{attachment.name}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs text-gray-500">
                                {(attachment.size / 1024 / 1024).toFixed(1)} MB
                              </span>
                              <Button variant="outline" size="sm">
                                <Download className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Comments */}
                  {selectedApproval.comments && selectedApproval.comments.length > 0 && (
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-3">Comments</h4>
                      <div className="space-y-3">
                        {selectedApproval.comments.map((comment, index) => (
                          <div key={index} className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-sm">{comment.user}</span>
                              <span className="text-xs text-gray-500">{formatDate(comment.timestamp)}</span>
                            </div>
                            <p className="text-sm text-gray-700">{comment.comment}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="p-6 border-t border-gray-200">
                <div className="flex justify-end space-x-3">
                  {selectedApproval.status === 'pending' && (
                    <>
                      <Button
                        onClick={() => handleApprove(selectedApproval.id)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <CheckSquare className="h-4 w-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => handleReject(selectedApproval.id)}
                        variant="outline"
                        className="border-red-300 text-red-600 hover:bg-red-50"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                    </>
                  )}
                  <Button
                    onClick={() => setSelectedApproval(null)}
                    variant="outline"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Approval/Rejection Action Dialog */}
        {showActionDialog && selectedApproval && (
          <div className="fixed inset-0 bg-gray-100 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {actionType === 'approve' ? 'Approve' : 'Reject'} Request
                  </h2>
                  <Button
                    onClick={handleCancelAction}
                    variant="ghost"
                    size="sm"
                  >
                    <XCircleIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {selectedApproval.proposal_name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {selectedApproval.department} • {formatCurrency(selectedApproval.amount)}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Comments (Optional)
                    </label>
                    <Textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder={`Add a comment for this ${actionType} decision...`}
                      className="w-full"
                      rows={3}
                    />
                  </div>
                </div>
              </div>
              
              <div className="p-6 border-t border-gray-200">
                <div className="flex justify-end space-x-3">
                  <Button
                    onClick={handleCancelAction}
                    variant="outline"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmitAction}
                    disabled={actionLoading}
                    className={
                      actionType === 'approve' 
                        ? 'bg-green-600 hover:bg-green-700 text-white' 
                        : 'bg-red-600 hover:bg-red-700 text-white'
                    }
                  >
                    {actionLoading ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        {actionType === 'approve' ? 'Approving...' : 'Rejecting...'}
                      </>
                    ) : (
                      <>
                        {actionType === 'approve' ? (
                          <CheckSquare className="h-4 w-4 mr-2" />
                        ) : (
                          <X className="h-4 w-4 mr-2" />
                        )}
                        {actionType === 'approve' ? 'Approve' : 'Reject'}
                      </>
                    )}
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
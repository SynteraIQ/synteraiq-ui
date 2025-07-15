"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@ui/card";
import { Button } from "@ui/button";
import { Badge } from "@ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@ui/tabs";
import { 
  ArrowLeft, Settings, Users, Edit, Plus, Search, Filter, 
  Workflow, CheckCircle, Clock, AlertCircle, TrendingUp, 
  DollarSign, Calendar, MoreHorizontal, Eye, Trash2, Copy,
  Play, Pause, Zap, Shield, UserCheck, ArrowRight, 
  Building, FileText, Target, BarChart3
} from "lucide-react";
import { useOrgAssistant } from "../../../../../context/OrgAssistantContext";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Mock workflow data
const mockApprovalFlows = [
  {
    id: '1',
    name: 'Standard CapEx Approval',
    description: 'Standard approval flow for CapEx requests under $1M',
    type: 'Approval Flow',
    status: 'Active',
    priority: 'High',
    steps: [
      { id: '1', name: 'Department Review', role: 'Department Head', order: 1, estimatedDays: 2 },
      { id: '2', name: 'Finance Review', role: 'Finance Manager', order: 2, estimatedDays: 3 },
      { id: '3', name: 'Executive Approval', role: 'CFO', order: 3, estimatedDays: 2 }
    ],
    rules: [
      { condition: 'Amount < $1M', action: 'Use Standard Flow' },
      { condition: 'Department = IT', action: 'Add IT Security Review' }
    ],
    totalSteps: 3,
    avgCompletionTime: 7,
    successRate: 85,
    activeRequests: 12
  },
  {
    id: '2',
    name: 'High-Value Project Approval',
    description: 'Multi-level approval for projects over $5M',
    type: 'Approval Flow',
    status: 'Active',
    priority: 'High',
    steps: [
      { id: '1', name: 'Initial Review', role: 'Department Head', order: 1, estimatedDays: 3 },
      { id: '2', name: 'Finance Analysis', role: 'Finance Director', order: 2, estimatedDays: 5 },
      { id: '3', name: 'Risk Assessment', role: 'Risk Manager', order: 3, estimatedDays: 3 },
      { id: '4', name: 'Board Approval', role: 'Board Member', order: 4, estimatedDays: 7 }
    ],
    rules: [
      { condition: 'Amount > $5M', action: 'Use High-Value Flow' },
      { condition: 'Risk Level = High', action: 'Add External Review' }
    ],
    totalSteps: 4,
    avgCompletionTime: 18,
    successRate: 92,
    activeRequests: 3
  },
  {
    id: '3',
    name: 'Emergency Maintenance',
    description: 'Fast-track approval for critical maintenance',
    type: 'Approval Flow',
    status: 'Active',
    priority: 'Medium',
    steps: [
      { id: '1', name: 'Safety Assessment', role: 'Safety Officer', order: 1, estimatedDays: 1 },
      { id: '2', name: 'Executive Approval', role: 'COO', order: 2, estimatedDays: 1 }
    ],
    rules: [
      { condition: 'Type = Emergency', action: 'Use Emergency Flow' },
      { condition: 'Safety Critical = Yes', action: 'Bypass Finance Review' }
    ],
    totalSteps: 2,
    avgCompletionTime: 2,
    successRate: 98,
    activeRequests: 5
  }
];

const mockRuleBasedWorkflows = [
  {
    id: '1',
    name: 'Budget Threshold Rules',
    description: 'Automated routing based on budget thresholds',
    type: 'Rule-Based',
    status: 'Active',
    priority: 'High',
    rules: [
      { condition: 'Amount < $10K', action: 'Auto-approve', priority: 'Low' },
      { condition: 'Amount $10K - $100K', action: 'Department Head Approval', priority: 'Medium' },
      { condition: 'Amount $100K - $1M', action: 'Finance + Executive Approval', priority: 'High' },
      { condition: 'Amount > $1M', action: 'Board Approval Required', priority: 'Critical' }
    ],
    triggers: ['New Proposal Submitted', 'Budget Change'],
    automationLevel: 'High',
    lastExecuted: '2 hours ago',
    executionCount: 156
  },
  {
    id: '2',
    name: 'Department-Based Routing',
    description: 'Route proposals based on department and type',
    type: 'Rule-Based',
    status: 'Active',
    priority: 'Medium',
    rules: [
      { condition: 'Department = IT', action: 'IT Security Review Required', priority: 'High' },
      { condition: 'Department = Operations', action: 'Safety Review Required', priority: 'High' },
      { condition: 'Department = Finance', action: 'Compliance Review Required', priority: 'Medium' },
      { condition: 'Type = Infrastructure', action: 'Engineering Review Required', priority: 'High' }
    ],
    triggers: ['Department Change', 'Proposal Type Change'],
    automationLevel: 'Medium',
    lastExecuted: '1 day ago',
    executionCount: 89
  },
  {
    id: '3',
    name: 'Risk-Based Escalation',
    description: 'Escalate high-risk proposals automatically',
    type: 'Rule-Based',
    status: 'Active',
    priority: 'High',
    rules: [
      { condition: 'Risk Score > 8', action: 'Escalate to Risk Committee', priority: 'Critical' },
      { condition: 'Risk Score 5-8', action: 'Add Risk Review Step', priority: 'High' },
      { condition: 'Risk Score < 5', action: 'Standard Flow', priority: 'Low' }
    ],
    triggers: ['Risk Assessment Complete', 'Risk Score Update'],
    automationLevel: 'High',
    lastExecuted: '30 minutes ago',
    executionCount: 234
  }
];

export default function WorkflowManagementPage() {
  const { orgId, assistantId } = useParams();
  const router = useRouter();
  const { organizations, assistants } = useOrgAssistant();
  const [currentOrg, setCurrentOrg] = useState<any>(null);
  const [currentAssistant, setCurrentAssistant] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("approval-flows");

  useEffect(() => {
    const org = organizations.find(o => o.id === orgId);
    const assistant = assistants.find(a => a.id === assistantId && a.orgId === orgId);
    setCurrentOrg(org);
    setCurrentAssistant(assistant);
  }, [orgId, assistantId, organizations, assistants]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-700';
      case 'Inactive': return 'bg-gray-100 text-gray-700';
      case 'Draft': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-700';
      case 'High': return 'bg-orange-100 text-orange-700';
      case 'Medium': return 'bg-yellow-100 text-yellow-700';
      case 'Low': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (!currentOrg || !currentAssistant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Workflow className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Assistant Not Found</h2>
          <p className="text-gray-600 mb-4">The requested assistant could not be found.</p>
          <Button onClick={() => router.push(`/dashboard/${orgId}/assistants`)}>
            Back to Assistants
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => router.push(`/dashboard/${orgId}/assistants/${assistantId}`)}
              className="p-2"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <Workflow className="w-8 h-8 text-purple-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Workflow Management</h1>
              <p className="text-gray-600">{currentAssistant.name} • {currentOrg.name} • Approval Flows & Rules</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
            <Button className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Workflow
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Active Workflows</CardTitle>
              <Workflow className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{mockApprovalFlows.length + mockRuleBasedWorkflows.length}</div>
              <p className="text-xs text-gray-500">Total active workflows</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Active Requests</CardTitle>
              <Clock className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {mockApprovalFlows.reduce((sum, flow) => sum + flow.activeRequests, 0)}
              </div>
              <p className="text-xs text-gray-500">In progress</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Avg Completion</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">9.2 days</div>
              <p className="text-xs text-gray-500">Across all workflows</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Success Rate</CardTitle>
              <CheckCircle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">91.7%</div>
              <p className="text-xs text-gray-500">Approval rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-white border border-gray-200">
            <TabsTrigger value="approval-flows" className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700">
              <UserCheck className="w-4 h-4 mr-2" />
              Approval Flows
            </TabsTrigger>
            <TabsTrigger value="rule-based" className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700">
              <Zap className="w-4 h-4 mr-2" />
              Rule-Based Workflows
            </TabsTrigger>
          </TabsList>

          {/* Approval Flows Tab */}
          <TabsContent value="approval-flows" className="space-y-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-purple-600" />
                    Approval Flows
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search workflows..."
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    <Button variant="outline" size="sm">
                      <Filter className="w-4 h-4 mr-2" />
                      Filter
                    </Button>
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      New Flow
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockApprovalFlows.map((workflow) => (
                    <div key={workflow.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-semibold text-gray-900">{workflow.name}</h3>
                            <Badge className={getStatusColor(workflow.status)}>
                              {workflow.status}
                            </Badge>
                            <Badge className={getPriorityColor(workflow.priority)}>
                              {workflow.priority}
                            </Badge>
                          </div>
                          <p className="text-gray-600 mb-4">{workflow.description}</p>
                          
                          {/* Workflow Steps */}
                          <div className="mb-4">
                            <h4 className="font-medium text-gray-900 mb-2">Approval Steps:</h4>
                            <div className="space-y-2">
                              {workflow.steps.map((step, index) => (
                                <div key={step.id} className="flex items-center gap-3">
                                  <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                                    <span className="text-xs font-medium text-purple-700">{step.order}</span>
                                  </div>
                                  <div className="flex-1">
                                    <span className="font-medium text-gray-900">{step.name}</span>
                                    <span className="text-sm text-gray-500 ml-2">• {step.role}</span>
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {step.estimatedDays} days
                                  </div>
                                  {index < workflow.steps.length - 1 && (
                                    <ArrowRight className="w-4 h-4 text-gray-400" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Rules */}
                          <div className="mb-4">
                            <h4 className="font-medium text-gray-900 mb-2">Rules:</h4>
                            <div className="space-y-1">
                              {workflow.rules.map((rule, index) => (
                                <div key={index} className="text-sm text-gray-600">
                                  <span className="font-medium">If:</span> {rule.condition} 
                                  <span className="font-medium ml-2">Then:</span> {rule.action}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Metrics */}
                          <div className="grid grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">Steps:</span>
                              <div className="font-medium text-gray-900">{workflow.totalSteps}</div>
                            </div>
                            <div>
                              <span className="text-gray-500">Avg Time:</span>
                              <div className="font-medium text-gray-900">{workflow.avgCompletionTime} days</div>
                            </div>
                            <div>
                              <span className="text-gray-500">Success Rate:</span>
                              <div className="font-medium text-gray-900">{workflow.successRate}%</div>
                            </div>
                            <div>
                              <span className="text-gray-500">Active:</span>
                              <div className="font-medium text-gray-900">{workflow.activeRequests}</div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Rule-Based Workflows Tab */}
          <TabsContent value="rule-based" className="space-y-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-orange-600" />
                    Rule-Based Workflows
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Filter className="w-4 h-4 mr-2" />
                      Filter
                    </Button>
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      New Rule
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockRuleBasedWorkflows.map((workflow) => (
                    <div key={workflow.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-semibold text-gray-900">{workflow.name}</h3>
                            <Badge className={getStatusColor(workflow.status)}>
                              {workflow.status}
                            </Badge>
                            <Badge className={getPriorityColor(workflow.priority)}>
                              {workflow.priority}
                            </Badge>
                          </div>
                          <p className="text-gray-600 mb-4">{workflow.description}</p>
                          
                          {/* Rules */}
                          <div className="mb-4">
                            <h4 className="font-medium text-gray-900 mb-2">Rules:</h4>
                            <div className="space-y-2">
                              {workflow.rules.map((rule, index) => (
                                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                  <Badge className={getPriorityColor(rule.priority)}>
                                    {rule.priority}
                                  </Badge>
                                  <div className="flex-1">
                                    <span className="font-medium text-gray-900">If:</span> {rule.condition}
                                  </div>
                                  <ArrowRight className="w-4 h-4 text-gray-400" />
                                  <div className="text-gray-900">
                                    <span className="font-medium">Then:</span> {rule.action}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Triggers and Metrics */}
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-medium text-gray-900 mb-2">Triggers:</h4>
                              <div className="space-y-1">
                                {workflow.triggers.map((trigger, index) => (
                                  <div key={index} className="text-sm text-gray-600 flex items-center gap-2">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                                    {trigger}
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900 mb-2">Metrics:</h4>
                              <div className="space-y-2 text-sm">
                                <div>
                                  <span className="text-gray-500">Automation Level:</span>
                                  <Badge className="ml-2 bg-green-100 text-green-700">
                                    {workflow.automationLevel}
                                  </Badge>
                                </div>
                                <div>
                                  <span className="text-gray-500">Last Executed:</span>
                                  <div className="font-medium text-gray-900">{workflow.lastExecuted}</div>
                                </div>
                                <div>
                                  <span className="text-gray-500">Total Executions:</span>
                                  <div className="font-medium text-gray-900">{workflow.executionCount}</div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Play className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
} 
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Badge } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { 
  Plus, Search, Filter, Download, Eye, Edit, Trash2, Send,
  TrendingUp, Calendar, DollarSign, CheckCircle, Clock,
  AlertCircle, BarChart3, FileText, Users, ArrowRight
} from "lucide-react";

// Mock proposals data
const mockProposals = [
  {
    id: "prop-001",
    title: "Terminal 3 Security System Upgrade",
    description: "Upgrade of security systems including CCTV and access control for Terminal 3",
    category: "Technology",
    budget: 2500000,
    requestedBy: "David Rodriguez",
    department: "IT",
    status: "Under Review",
    priority: "High",
    submittedDate: "2024-01-15",
    expectedStartDate: "2024-03-01",
    expectedEndDate: "2024-08-31",
    approvalLevel: "Level 2",
    currentApprover: "Sarah Johnson",
    workflowStep: 2,
    totalSteps: 3,
    attachments: ["Security_Proposal.pdf", "Budget_Breakdown.xlsx"],
    justification: "Critical security upgrade required for compliance and passenger safety"
  },
  {
    id: "prop-002",
    title: "Runway Lighting System Replacement",
    description: "Replacement of aging runway lighting system with LED technology",
    category: "Infrastructure",
    budget: 1800000,
    requestedBy: "Mike Chen",
    department: "Engineering",
    status: "Approved",
    priority: "Medium",
    submittedDate: "2024-01-10",
    expectedStartDate: "2024-02-15",
    expectedEndDate: "2024-06-30",
    approvalLevel: "Level 1",
    currentApprover: "Completed",
    workflowStep: 3,
    totalSteps: 3,
    attachments: ["Lighting_Proposal.pdf", "Technical_Specs.pdf"],
    justification: "Energy efficiency improvement and maintenance cost reduction"
  },
  {
    id: "prop-003",
    title: "Passenger Information Display System",
    description: "Installation of new digital display systems throughout terminals",
    category: "Technology",
    budget: 3200000,
    requestedBy: "Lisa Wang",
    department: "Operations",
    status: "Draft",
    priority: "Medium",
    submittedDate: "2024-01-20",
    expectedStartDate: "2024-04-01",
    expectedEndDate: "2024-09-30",
    approvalLevel: "Level 3",
    currentApprover: "Pending",
    workflowStep: 1,
    totalSteps: 4,
    attachments: ["Display_Proposal.pdf"],
    justification: "Enhanced passenger experience and operational efficiency"
  },
  {
    id: "prop-004",
    title: "Emergency Response Vehicle Fleet",
    description: "Purchase of new emergency response vehicles for airport operations",
    category: "Equipment",
    budget: 1200000,
    requestedBy: "Robert Kim",
    department: "Safety",
    status: "Rejected",
    priority: "High",
    submittedDate: "2024-01-05",
    expectedStartDate: "2024-02-01",
    expectedEndDate: "2024-05-31",
    approvalLevel: "Level 2",
    currentApprover: "Rejected by Finance",
    workflowStep: 2,
    totalSteps: 3,
    attachments: ["Vehicle_Proposal.pdf", "Safety_Assessment.pdf"],
    justification: "Replacement of aging emergency response fleet for safety compliance"
  }
];

const statusColors = {
  "Draft": "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
  "Under Review": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  "Approved": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  "Rejected": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  "On Hold": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300"
};

const priorityColors = {
  "High": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  "Medium": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  "Low": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
};

const categoryColors = {
  "Technology": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  "Infrastructure": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  "Equipment": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300",
  "Facilities": "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300"
};

export default function ProposalsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");

  const filteredProposals = mockProposals.filter(proposal => {
    const matchesSearch = proposal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         proposal.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         proposal.requestedBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === "all" || proposal.status === selectedStatus;
    const matchesCategory = selectedCategory === "all" || proposal.category === selectedCategory;
    const matchesPriority = selectedPriority === "all" || proposal.priority === selectedPriority;
    
    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  const totalBudget = mockProposals.reduce((sum, proposal) => sum + proposal.budget, 0);
  const approvedProposals = mockProposals.filter(p => p.status === "Approved").length;
  const pendingProposals = mockProposals.filter(p => p.status === "Under Review").length;
  const draftProposals = mockProposals.filter(p => p.status === "Draft").length;

  const getWorkflowProgress = (step: number, total: number) => {
    return (step / total) * 100;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Proposal Management</h1>
          <p className="text-muted-foreground mt-1">
            Create, track, and manage CapEx proposals with approval workflows
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            New Proposal
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Budget</p>
                <p className="text-2xl font-bold text-foreground">
                  ${(totalBudget / 1000000).toFixed(1)}M
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-foreground">{approvedProposals}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Under Review</p>
                <p className="text-2xl font-bold text-foreground">{pendingProposals}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Drafts</p>
                <p className="text-2xl font-bold text-foreground">{draftProposals}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search proposals..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Status</option>
                <option value="Draft">Draft</option>
                <option value="Under Review">Under Review</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="On Hold">On Hold</option>
              </select>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Categories</option>
                <option value="Technology">Technology</option>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Equipment">Equipment</option>
                <option value="Facilities">Facilities</option>
              </select>
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Proposals List */}
      <div className="space-y-4">
        {filteredProposals.map((proposal) => (
          <Card key={proposal.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground mb-1">
                        {proposal.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {proposal.description}
                      </p>
                      <div className="flex flex-wrap gap-2 mb-2">
                        <Badge className={statusColors[proposal.status as keyof typeof statusColors]}>
                          {proposal.status}
                        </Badge>
                        <Badge className={priorityColors[proposal.priority as keyof typeof priorityColors]}>
                          {proposal.priority}
                        </Badge>
                        <Badge className={categoryColors[proposal.category as keyof typeof categoryColors]}>
                          {proposal.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-foreground">
                        ${(proposal.budget / 1000000).toFixed(1)}M
                      </p>
                      <p className="text-sm text-muted-foreground">Budget</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-muted-foreground">Requested By</p>
                      <p className="font-medium">{proposal.requestedBy}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Department</p>
                      <p className="font-medium">{proposal.department}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Submitted</p>
                      <p className="font-medium">{proposal.submittedDate}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Timeline</p>
                      <p className="font-medium">{proposal.expectedStartDate} - {proposal.expectedEndDate}</p>
                    </div>
                  </div>

                  {/* Workflow Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-foreground">Approval Progress</span>
                      <span className="text-sm text-muted-foreground">
                        Step {proposal.workflowStep} of {proposal.totalSteps}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-[#a259ff] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${getWorkflowProgress(proposal.workflowStep, proposal.totalSteps)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>Current: {proposal.currentApprover}</span>
                      <span>{proposal.approvalLevel}</span>
                    </div>
                  </div>

                  {/* Justification */}
                  <div className="bg-muted p-3 rounded-lg mb-4">
                    <h4 className="text-sm font-medium text-foreground mb-1">Justification</h4>
                    <p className="text-sm text-muted-foreground">{proposal.justification}</p>
                  </div>

                  {/* Attachments */}
                  {proposal.attachments.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="w-4 h-4" />
                      <span>{proposal.attachments.length} attachment(s)</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 lg:flex-col">
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                  {proposal.status === "Draft" && (
                    <Button variant="outline" size="sm">
                      <Send className="w-4 h-4" />
                    </Button>
                  )}
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProposals.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No proposals found</h3>
              <p>Try adjusting your search or filter criteria, or create a new proposal.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 
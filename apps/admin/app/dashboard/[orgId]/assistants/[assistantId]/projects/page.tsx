"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Badge } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { 
  Search, Filter, Download, Eye, Edit, Trash2, Plus,
  TrendingUp, Calendar, DollarSign, CheckCircle, Clock,
  AlertCircle, BarChart3, PieChart, FileText
} from "lucide-react";

// Mock data for approved projects
const mockProjects = [
  {
    id: "proj-001",
    name: "Terminal 3 Expansion",
    category: "Infrastructure",
    budget: 25000000,
    spent: 18500000,
    status: "In Progress",
    startDate: "2024-01-15",
    endDate: "2024-12-31",
    priority: "High",
    department: "Operations",
    manager: "Sarah Johnson",
    completion: 74,
    description: "Expansion of Terminal 3 to accommodate increased passenger traffic"
  },
  {
    id: "proj-002",
    name: "Runway Maintenance",
    category: "Maintenance",
    budget: 8500000,
    spent: 8200000,
    status: "Completed",
    startDate: "2024-03-01",
    endDate: "2024-08-15",
    priority: "Medium",
    department: "Engineering",
    manager: "Mike Chen",
    completion: 100,
    description: "Comprehensive maintenance and resurfacing of main runway"
  },
  {
    id: "proj-003",
    name: "Security System Upgrade",
    category: "Technology",
    budget: 12000000,
    spent: 6500000,
    status: "In Progress",
    startDate: "2024-02-01",
    endDate: "2025-01-31",
    priority: "High",
    department: "IT",
    manager: "David Rodriguez",
    completion: 54,
    description: "Upgrade of security systems including CCTV and access control"
  },
  {
    id: "proj-004",
    name: "Parking Structure",
    category: "Infrastructure",
    budget: 18000000,
    spent: 0,
    status: "Planning",
    startDate: "2024-09-01",
    endDate: "2025-06-30",
    priority: "Medium",
    department: "Operations",
    manager: "Lisa Wang",
    completion: 0,
    description: "New multi-level parking structure for Terminal 2"
  },
  {
    id: "proj-005",
    name: "Energy Efficiency Upgrade",
    category: "Sustainability",
    budget: 6500000,
    spent: 4200000,
    status: "In Progress",
    startDate: "2024-04-01",
    endDate: "2024-11-30",
    priority: "Low",
    department: "Facilities",
    manager: "Robert Kim",
    completion: 65,
    description: "LED lighting upgrade and HVAC system optimization"
  }
];

const statusColors = {
  "Planning": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  "In Progress": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  "Completed": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  "On Hold": "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
};

const priorityColors = {
  "High": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  "Medium": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  "Low": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
};

export default function ProjectsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredProjects = mockProjects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.manager.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === "all" || project.status === selectedStatus;
    const matchesCategory = selectedCategory === "all" || project.category === selectedCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const totalBudget = mockProjects.reduce((sum, project) => sum + project.budget, 0);
  const totalSpent = mockProjects.reduce((sum, project) => sum + project.spent, 0);
  const completedProjects = mockProjects.filter(p => p.status === "Completed").length;
  const inProgressProjects = mockProjects.filter(p => p.status === "In Progress").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Approved Projects</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track approved CapEx projects
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            New Project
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
                <p className="text-sm font-medium text-muted-foreground">Total Spent</p>
                <p className="text-2xl font-bold text-foreground">
                  ${(totalSpent / 1000000).toFixed(1)}M
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-foreground">{inProgressProjects}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-foreground">{completedProjects}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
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
                  placeholder="Search projects..."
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
                <option value="Planning">Planning</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Categories</option>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Technology">Technology</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Sustainability">Sustainability</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects List */}
      <div className="space-y-4">
        {filteredProjects.map((project) => (
          <Card key={project.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-1">
                        {project.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {project.description}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={statusColors[project.status as keyof typeof statusColors]}>
                        {project.status}
                      </Badge>
                      <Badge className={priorityColors[project.priority as keyof typeof priorityColors]}>
                        {project.priority}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Budget</p>
                      <p className="font-medium">${(project.budget / 1000000).toFixed(1)}M</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Spent</p>
                      <p className="font-medium">${(project.spent / 1000000).toFixed(1)}M</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Manager</p>
                      <p className="font-medium">{project.manager}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Department</p>
                      <p className="font-medium">{project.department}</p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{project.completion}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-[#a259ff] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${project.completion}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{project.startDate} - {project.endDate}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <BarChart3 className="w-4 h-4" />
                      <span>{project.category}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 lg:flex-col">
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <FileText className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground">
              <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No projects found</h3>
              <p>Try adjusting your search or filter criteria.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 
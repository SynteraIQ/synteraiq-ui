"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Badge } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { 
  Upload, Download, Eye, Edit, Trash2, Plus, Search, Filter,
  TrendingUp, Calendar, DollarSign, CheckCircle, Clock,
  AlertCircle, BarChart3, FileText, RefreshCw
} from "lucide-react";

// Mock AOP data
const mockAOPData = [
  {
    id: "aop-001",
    name: "2024 Annual Operating Plan",
    year: 2024,
    status: "Active",
    totalBudget: 50000000,
    allocatedBudget: 45000000,
    categories: [
      { name: "Infrastructure", budget: 20000000, spent: 18000000 },
      { name: "Equipment", budget: 15000000, spent: 12000000 },
      { name: "Technology", budget: 10000000, spent: 10000000 },
      { name: "Facilities", budget: 5000000, spent: 5000000 }
    ],
    lastUpdated: "2024-01-15",
    createdBy: "Sarah Johnson",
    approvalStatus: "Approved"
  },
  {
    id: "aop-002",
    name: "2025 Annual Operating Plan",
    year: 2025,
    status: "Draft",
    totalBudget: 55000000,
    allocatedBudget: 0,
    categories: [
      { name: "Infrastructure", budget: 22000000, spent: 0 },
      { name: "Equipment", budget: 16000000, spent: 0 },
      { name: "Technology", budget: 11000000, spent: 0 },
      { name: "Facilities", budget: 6000000, spent: 0 }
    ],
    lastUpdated: "2024-12-01",
    createdBy: "Mike Chen",
    approvalStatus: "Pending"
  }
];

const statusColors = {
  "Active": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  "Draft": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  "Archived": "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
};

const approvalColors = {
  "Approved": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  "Pending": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  "Rejected": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
};

export default function AOPPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [uploading, setUploading] = useState(false);

  const filteredAOP = mockAOPData.filter(aop => {
    const matchesSearch = aop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         aop.createdBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesYear = selectedYear === "all" || aop.year.toString() === selectedYear;
    const matchesStatus = selectedStatus === "all" || aop.status === selectedStatus;
    
    return matchesSearch && matchesYear && matchesStatus;
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    // Simulate file upload
    await new Promise(resolve => setTimeout(resolve, 2000));
    setUploading(false);
    // Reset file input
    e.target.value = "";
  };

  const totalBudget = mockAOPData.reduce((sum, aop) => sum + aop.totalBudget, 0);
  const totalAllocated = mockAOPData.reduce((sum, aop) => sum + aop.allocatedBudget, 0);
  const activeAOPs = mockAOPData.filter(aop => aop.status === "Active").length;
  const pendingAOPs = mockAOPData.filter(aop => aop.approvalStatus === "Pending").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">AOP Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage Annual Operating Plans and budget allocations
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            New AOP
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
                <p className="text-sm font-medium text-muted-foreground">Allocated</p>
                <p className="text-2xl font-bold text-foreground">
                  ${(totalAllocated / 1000000).toFixed(1)}M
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
                <p className="text-sm font-medium text-muted-foreground">Active AOPs</p>
                <p className="text-2xl font-bold text-foreground">{activeAOPs}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Approval</p>
                <p className="text-2xl font-bold text-foreground">{pendingAOPs}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Upload AOP File</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">Upload AOP Excel/CSV File</h3>
            <p className="text-muted-foreground mb-4">
              Supported formats: .xlsx, .xls, .csv (Max 10MB)
            </p>
            <div className="flex gap-3 justify-center">
              <Input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="max-w-xs"
                disabled={uploading}
              />
              <Button disabled={uploading}>
                {uploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Upload"
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search AOPs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Years</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
              </select>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Status</option>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AOP List */}
      <div className="space-y-4">
        {filteredAOP.map((aop) => (
          <Card key={aop.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-1">
                        {aop.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Created by {aop.createdBy} • Last updated {aop.lastUpdated}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={statusColors[aop.status as keyof typeof statusColors]}>
                        {aop.status}
                      </Badge>
                      <Badge className={approvalColors[aop.approvalStatus as keyof typeof approvalColors]}>
                        {aop.approvalStatus}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-muted-foreground">Total Budget</p>
                      <p className="font-medium">${(aop.totalBudget / 1000000).toFixed(1)}M</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Allocated</p>
                      <p className="font-medium">${(aop.allocatedBudget / 1000000).toFixed(1)}M</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Year</p>
                      <p className="font-medium">{aop.year}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Categories</p>
                      <p className="font-medium">{aop.categories.length}</p>
                    </div>
                  </div>

                  {/* Budget Categories */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-foreground">Budget Categories</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {aop.categories.map((category, index) => (
                        <div key={index} className="bg-muted p-3 rounded-lg">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium">{category.name}</span>
                            <span className="text-sm text-muted-foreground">
                              ${(category.budget / 1000000).toFixed(1)}M
                            </span>
                          </div>
                          <div className="w-full bg-background rounded-full h-2">
                            <div 
                              className="bg-[#a259ff] h-2 rounded-full transition-all duration-300"
                              style={{ width: `${(category.spent / category.budget) * 100}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-xs text-muted-foreground mt-1">
                            <span>Spent: ${(category.spent / 1000000).toFixed(1)}M</span>
                            <span>{((category.spent / category.budget) * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                      ))}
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
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAOP.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No AOPs found</h3>
              <p>Try adjusting your search or filter criteria, or create a new AOP.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 
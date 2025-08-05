"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Badge } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { 
  Plus, Search, Filter, Download, Eye, Edit, Trash2, UserPlus,
  Users, Shield, Building, Mail, Phone, Calendar, CheckCircle,
  Clock, AlertCircle, MoreHorizontal, Settings
} from "lucide-react";

// Mock users data with RBAC roles
const mockUsers = [
  {
    id: "user-001",
    firstName: "Sarah",
    lastName: "Johnson",
    email: "sarah.johnson@gmr.com",
    phone: "+1-555-0123",
    department: "Operations",
    jobTitle: "Operations Director",
    status: "Active",
    roles: ["CAPEX_DIRECTOR", "ORGANIZATION_ADMIN"],
    approvalLevel: "Level 3",
    budgetLimit: 5000000,
    lastLogin: "2024-01-20 14:30",
    joinedDate: "2020-03-15",
    avatar: "SJ"
  },
  {
    id: "user-002",
    firstName: "Mike",
    lastName: "Chen",
    email: "mike.chen@gmr.com",
    phone: "+1-555-0124",
    department: "Engineering",
    jobTitle: "Engineering Manager",
    status: "Active",
    roles: ["DEPARTMENT_HEAD", "APPROVER_LEVEL_2"],
    approvalLevel: "Level 2",
    budgetLimit: 500000,
    lastLogin: "2024-01-20 09:15",
    joinedDate: "2021-06-10",
    avatar: "MC"
  },
  {
    id: "user-003",
    firstName: "David",
    lastName: "Rodriguez",
    email: "david.rodriguez@gmr.com",
    phone: "+1-555-0125",
    department: "IT",
    jobTitle: "IT Manager",
    status: "Active",
    roles: ["PROJECT_MANAGER", "APPROVER_LEVEL_1"],
    approvalLevel: "Level 1",
    budgetLimit: 100000,
    lastLogin: "2024-01-19 16:45",
    joinedDate: "2022-01-20",
    avatar: "DR"
  },
  {
    id: "user-004",
    firstName: "Lisa",
    lastName: "Wang",
    email: "lisa.wang@gmr.com",
    phone: "+1-555-0126",
    department: "Finance",
    jobTitle: "Finance Analyst",
    status: "Active",
    roles: ["FINANCE_ANALYST", "BUDGET_OWNER"],
    approvalLevel: "Level 2",
    budgetLimit: 250000,
    lastLogin: "2024-01-20 11:20",
    joinedDate: "2021-09-05",
    avatar: "LW"
  },
  {
    id: "user-005",
    firstName: "Robert",
    lastName: "Kim",
    email: "robert.kim@gmr.com",
    phone: "+1-555-0127",
    department: "Safety",
    jobTitle: "Safety Officer",
    status: "Inactive",
    roles: ["PROJECT_MEMBER"],
    approvalLevel: "None",
    budgetLimit: 0,
    lastLogin: "2024-01-10 08:30",
    joinedDate: "2023-02-15",
    avatar: "RK"
  }
];

const roleColors = {
  "CAPEX_DIRECTOR": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  "ORGANIZATION_ADMIN": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  "DEPARTMENT_HEAD": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  "PROJECT_MANAGER": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  "FINANCE_ANALYST": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  "BUDGET_OWNER": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300",
  "APPROVER_LEVEL_1": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  "APPROVER_LEVEL_2": "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300",
  "PROJECT_MEMBER": "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
};

const statusColors = {
  "Active": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  "Inactive": "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
  "Pending": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
};

const departmentColors = {
  "Operations": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  "Engineering": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  "IT": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  "Finance": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  "Safety": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
};

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedRole, setSelectedRole] = useState("all");

  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch = user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = selectedDepartment === "all" || user.department === selectedDepartment;
    const matchesStatus = selectedStatus === "all" || user.status === selectedStatus;
    const matchesRole = selectedRole === "all" || user.roles.includes(selectedRole);
    
    return matchesSearch && matchesDepartment && matchesStatus && matchesRole;
  });

  const activeUsers = mockUsers.filter(user => user.status === "Active").length;
  const totalUsers = mockUsers.length;
  const usersWithApproval = mockUsers.filter(user => user.approvalLevel !== "None").length;
  const recentLogins = mockUsers.filter(user => {
    const lastLoginDate = new Date(user.lastLogin);
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);
    return lastLoginDate > oneDayAgo;
  }).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage users, roles, and permissions across the organization
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button size="sm">
            <UserPlus className="w-4 h-4 mr-2" />
            Invite User
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold text-foreground">{totalUsers}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Users</p>
                <p className="text-2xl font-bold text-foreground">{activeUsers}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Approvers</p>
                <p className="text-2xl font-bold text-foreground">{usersWithApproval}</p>
              </div>
              <Shield className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Recent Logins</p>
                <p className="text-2xl font-bold text-foreground">{recentLogins}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-600 dark:text-orange-400" />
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
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Departments</option>
                <option value="Operations">Operations</option>
                <option value="Engineering">Engineering</option>
                <option value="IT">IT</option>
                <option value="Finance">Finance</option>
                <option value="Safety">Safety</option>
              </select>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Pending">Pending</option>
              </select>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Roles</option>
                <option value="CAPEX_DIRECTOR">CapEx Director</option>
                <option value="DEPARTMENT_HEAD">Department Head</option>
                <option value="PROJECT_MANAGER">Project Manager</option>
                <option value="FINANCE_ANALYST">Finance Analyst</option>
                <option value="APPROVER_LEVEL_1">Approver Level 1</option>
                <option value="APPROVER_LEVEL_2">Approver Level 2</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <div className="space-y-4">
        {filteredUsers.map((user) => (
          <Card key={user.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-[#a259ff] rounded-full flex items-center justify-center text-white font-semibold">
                        {user.avatar}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">
                          {user.firstName} {user.lastName}
                        </h3>
                        <p className="text-sm text-muted-foreground">{user.jobTitle}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={statusColors[user.status as keyof typeof statusColors]}>
                        {user.status}
                      </Badge>
                      <Badge className={departmentColors[user.department as keyof typeof departmentColors]}>
                        {user.department}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{user.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Joined {user.joinedDate}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Last: {user.lastLogin}</span>
                    </div>
                  </div>

                  {/* Roles and Permissions */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-foreground">Roles & Permissions</h4>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {user.roles.map((role) => (
                        <Badge key={role} className={roleColors[role as keyof typeof roleColors]}>
                          {role.replace(/_/g, " ")}
                        </Badge>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Approval Level</p>
                        <p className="font-medium">{user.approvalLevel}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Budget Limit</p>
                        <p className="font-medium">
                          {user.budgetLimit > 0 ? `$${(user.budgetLimit / 1000).toFixed(0)}K` : "None"}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Role Count</p>
                        <p className="font-medium">{user.roles.length}</p>
                      </div>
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
                    <Settings className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No users found</h3>
              <p>Try adjusting your search or filter criteria, or invite new users.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 
"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Badge } from "@synteraiq/design-system";
import { 
  Plus, 
  Search, 
  Bot, 
  Settings, 
  Users, 
  MessageSquare, 
  Activity,
  ChevronRight,
  MoreVertical
} from "lucide-react";
import { useParams } from "next/navigation";

interface Assistant {
  id: string;
  name: string;
  description: string;
  status: "active" | "inactive" | "training";
  type: "general" | "specialized" | "workflow";
  lastActive: string;
  conversations: number;
  users: number;
}

const mockAssistants: Assistant[] = [
  {
    id: "1",
    name: "CapEx Assistant",
    description: "Specialized assistant for Capital Expenditure management and approvals",
    status: "active",
    type: "specialized",
    lastActive: "2 hours ago",
    conversations: 156,
    users: 23
  },
  {
    id: "2",
    name: "Budget Analyst",
    description: "AI-powered budget analysis and forecasting assistant",
    status: "active",
    type: "specialized",
    lastActive: "1 hour ago",
    conversations: 89,
    users: 15
  },
  {
    id: "3",
    name: "Workflow Coordinator",
    description: "Manages approval workflows and process automation",
    status: "training",
    type: "workflow",
    lastActive: "5 hours ago",
    conversations: 34,
    users: 8
  },
  {
    id: "4",
    name: "General Assistant",
    description: "General purpose assistant for day-to-day operations",
    status: "inactive",
    type: "general",
    lastActive: "1 day ago",
    conversations: 267,
    users: 45
  }
];

export default function RegionAssistantsPage() {
  const params = useParams();
  const { orgId, regionId } = params;
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  const filteredAssistants = mockAssistants.filter(assistant => {
    const matchesSearch = assistant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         assistant.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === "all" || assistant.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "inactive": return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
      case "training": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "specialized": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "workflow": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
      case "general": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-background">
        <div className="flex items-center justify-between px-8 py-6">
          <div>
            <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
              <Link href="/dashboard" className="hover:text-foreground">Dashboard</Link>
              <ChevronRight className="w-4 h-4" />
              <Link href={`/dashboard/${orgId}`} className="hover:text-foreground">Organization</Link>
              <ChevronRight className="w-4 h-4" />
              <Link href={`/dashboard/${orgId}/regions`} className="hover:text-foreground">Regions</Link>
              <ChevronRight className="w-4 h-4" />
              <Link href={`/dashboard/${orgId}/regions/${regionId}`} className="hover:text-foreground">Region Details</Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-foreground">Assistants</span>
            </nav>
            <h1 className="text-3xl font-bold tracking-tight">Region Assistants</h1>
            <p className="text-muted-foreground mt-1">
              Manage AI assistants for {regionId}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
            <Link href={`/dashboard/${orgId}/regions/${regionId}/assistants/create`}>
              <Button className="bg-[#a259ff] hover:bg-[#8b4dff]">
                <Plus className="w-4 h-4 mr-2" />
                New Assistant
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="px-8 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search assistants..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-80"
              />
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="training">Training</option>
            </select>
          </div>
          <div className="text-sm text-muted-foreground">
            {filteredAssistants.length} assistant{filteredAssistants.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Assistants Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssistants.map((assistant) => (
            <Card key={assistant.id} className="hover:shadow-lg transition-shadow duration-200">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-[#a259ff] rounded-lg flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-semibold">{assistant.name}</CardTitle>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge className={getStatusColor(assistant.status)}>
                          {assistant.status}
                        </Badge>
                        <Badge className={getTypeColor(assistant.type)}>
                          {assistant.type}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {assistant.description}
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-muted-foreground">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Conversations
                    </div>
                    <span className="font-medium">{assistant.conversations}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-muted-foreground">
                      <Users className="w-4 h-4 mr-2" />
                      Active Users
                    </div>
                    <span className="font-medium">{assistant.users}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-muted-foreground">
                      <Activity className="w-4 h-4 mr-2" />
                      Last Active
                    </div>
                    <span className="font-medium">{assistant.lastActive}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 mt-4 pt-4 border-t border-border">
                  <Link href={`/dashboard/${orgId}/regions/${regionId}/assistants/${assistant.id}`}>
                    <Button variant="outline" size="sm" className="flex-1">
                      Configure
                    </Button>
                  </Link>
                  <Button variant="outline" size="sm">
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredAssistants.length === 0 && (
          <div className="text-center py-12">
            <Bot className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No assistants found</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery || selectedStatus !== "all" 
                ? "Try adjusting your search or filters"
                : "Get started by creating your first assistant"
              }
            </p>
            {!searchQuery && selectedStatus === "all" && (
              <Link href={`/dashboard/${orgId}/regions/${regionId}/assistants/create`}>
                <Button className="bg-[#a259ff] hover:bg-[#8b4dff]">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Assistant
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
} 
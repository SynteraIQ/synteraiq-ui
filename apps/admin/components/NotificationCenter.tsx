"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Button } from "@synteraiq/design-system";
import { Badge } from "@synteraiq/design-system";
import { 
  Bell, CheckCircle, AlertCircle, Clock, DollarSign, 
  Users, FileText, Settings, X, Check, Eye
} from "lucide-react";

// Mock notifications data
const mockNotifications = [
  {
    id: "notif-001",
    type: "approval",
    title: "Proposal Approval Required",
    message: "Terminal 3 Security System Upgrade proposal requires your approval",
    priority: "high",
    timestamp: "2024-01-20T14:30:00Z",
    read: false,
    action: "approve",
    proposalId: "prop-001",
    amount: 2500000
  },
  {
    id: "notif-002",
    type: "budget",
    title: "Budget Limit Warning",
    message: "Engineering department has reached 85% of allocated budget",
    priority: "medium",
    timestamp: "2024-01-20T12:15:00Z",
    read: false,
    action: "review",
    department: "Engineering"
  },
  {
    id: "notif-003",
    type: "workflow",
    title: "Workflow Step Completed",
    message: "Runway Lighting System proposal has been approved at Level 1",
    priority: "low",
    timestamp: "2024-01-20T10:45:00Z",
    read: true,
    action: "view",
    proposalId: "prop-002"
  },
  {
    id: "notif-004",
    type: "system",
    title: "System Maintenance",
    message: "Scheduled maintenance will occur tonight from 2-4 AM",
    priority: "medium",
    timestamp: "2024-01-20T09:30:00Z",
    read: false,
    action: "dismiss"
  },
  {
    id: "notif-005",
    type: "user",
    title: "New User Invitation",
    message: "Lisa Wang has been invited to join the Finance department",
    priority: "low",
    timestamp: "2024-01-20T08:15:00Z",
    read: true,
    action: "view",
    userId: "user-004"
  }
];

const notificationTypes = {
  approval: {
    icon: CheckCircle,
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-100 dark:bg-blue-900"
  },
  budget: {
    icon: DollarSign,
    color: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-100 dark:bg-yellow-900"
  },
  workflow: {
    icon: FileText,
    color: "text-green-600 dark:text-green-400",
    bgColor: "bg-green-100 dark:bg-green-900"
  },
  system: {
    icon: Settings,
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-900"
  },
  user: {
    icon: Users,
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-100 dark:bg-orange-900"
  }
};

const priorityColors = {
  high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
};

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState("all");

  const unreadCount = notifications.filter(n => !n.read).length;

  const filteredNotifications = notifications.filter(notification => {
    if (filter === "all") return true;
    if (filter === "unread") return !notification.read;
    return notification.type === filter;
  });

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(n => ({ ...n, read: true }))
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const handleAction = (notification: any) => {
    switch (notification.action) {
      case "approve":
        // Handle approval action
        console.log("Approving proposal:", notification.proposalId);
        break;
      case "review":
        // Handle review action
        console.log("Reviewing budget for:", notification.department);
        break;
      case "view":
        // Handle view action
        console.log("Viewing details for:", notification.proposalId || notification.userId);
        break;
      case "dismiss":
        // Handle dismiss action
        deleteNotification(notification.id);
        break;
    }
    markAsRead(notification.id);
  };

  return (
    <div className="relative">
      {/* Notification Bell */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Notification Panel */}
      {isOpen && (
        <div className="absolute right-0 top-12 w-96 bg-background border border-border rounded-lg shadow-lg z-50">
          <Card className="border-0 shadow-none">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">Notifications</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={markAllAsRead}
                    className="text-xs"
                  >
                    Mark all read
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsOpen(false)}
                    className="p-1"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              {/* Filter Tabs */}
              <div className="flex gap-1 mt-3">
                {[
                  { key: "all", label: "All" },
                  { key: "unread", label: "Unread" },
                  { key: "approval", label: "Approvals" },
                  { key: "budget", label: "Budget" },
                  { key: "workflow", label: "Workflow" }
                ].map((tab) => (
                  <Button
                    key={tab.key}
                    variant={filter === tab.key ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setFilter(tab.key)}
                    className="text-xs h-7"
                  >
                    {tab.label}
                  </Button>
                ))}
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <div className="max-h-96 overflow-y-auto">
                {filteredNotifications.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No notifications</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {filteredNotifications.map((notification) => {
                      const typeConfig = notificationTypes[notification.type as keyof typeof notificationTypes];
                      const IconComponent = typeConfig.icon;
                      
                      return (
                        <div
                          key={notification.id}
                          className={`p-4 border-b border-border hover:bg-muted/50 transition-colors ${
                            !notification.read ? "bg-blue-50 dark:bg-blue-950/20" : ""
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-full ${typeConfig.bgColor}`}>
                              <IconComponent className={`w-4 h-4 ${typeConfig.color}`} />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h4 className="text-sm font-medium text-foreground">
                                      {notification.title}
                                    </h4>
                                    <Badge className={priorityColors[notification.priority as keyof typeof priorityColors]}>
                                      {notification.priority}
                                    </Badge>
                                    {!notification.read && (
                                      <div className="w-2 h-2 bg-blue-600 rounded-full" />
                                    )}
                                  </div>
                                  <p className="text-sm text-muted-foreground mb-2">
                                    {notification.message}
                                  </p>
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-muted-foreground">
                                      {formatTimeAgo(notification.timestamp)}
                                    </span>
                                    <div className="flex gap-1">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleAction(notification)}
                                        className="h-6 px-2 text-xs"
                                      >
                                        {notification.action === "approve" && <Check className="w-3 h-3 mr-1" />}
                                        {notification.action === "view" && <Eye className="w-3 h-3 mr-1" />}
                                        {notification.action}
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => deleteNotification(notification.id)}
                                        className="h-6 px-2 text-xs"
                                      >
                                        <X className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
} 
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FilePlus,
  FolderKanban,
  CalendarClock,
  TrendingUp,
  Bell,
  FileText,
  Users,
  Settings,
  LogOut,
  BarChart3,
  ChevronLeft,
  ClipboardList,
  CreditCard,
  Calculator,
  Workflow
} from "lucide-react";
import { Button } from '@ui/button';
import { useAuth } from '../lib/auth-context';

interface SidebarProps {
  user?: {
    name: string;
    email: string;
    roles?: string[];
  };
}

const capexSidebarItems = [
  {
    section: "Main",
    items: [
      { name: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" />, href: "/dashboard" },
      { name: "Upload AOP", icon: <FilePlus className="w-5 h-5" />, href: "/upload-aop" },
      { name: "CapEx Proposal", icon: <ClipboardList className="w-5 h-5" />, href: "/capex-request" },
      { name: "Workflows", icon: <Workflow className="w-5 h-5" />, href: "/workflows" },
      { name: "Projects", icon: <FolderKanban className="w-5 h-5" />, href: "/projects" },
      { name: "Approvals", icon: <CalendarClock className="w-5 h-5" />, href: "/approvals" },
      { name: "Analytics", icon: <TrendingUp className="w-5 h-5" />, href: "/analytics" },
    ],
  },
  {
    section: "Tools",
    items: [
      { name: "Notifications", icon: <Bell className="w-5 h-5" />, href: "/notifications" },
      { name: "Reports", icon: <FileText className="w-5 h-5" />, href: "/reports" },
    ],
  },
  {
    section: "Admin",
    items: [
      { name: "Team", icon: <Users className="w-5 h-5" />, href: "/team" },
      { name: "Settings", icon: <Settings className="w-5 h-5" />, href: "/settings" },
      { name: "Pricing", icon: <CreditCard className="w-5 h-5" />, href: "/account/plans" },
      { name: "Pricing Models", icon: <Calculator className="w-5 h-5" />, href: "/account/pricing" },
    ],
  },
  {
    section: "Account",
    items: [
      { name: "Log out", icon: <LogOut className="w-5 h-5" />, href: "/logout" },
    ],
  },
];

function getSidebarByRole(role: string) {
  const isAdmin = role === "admin";
  const isFinance = role === "finance";
  const isIndividual = role === "individual";

  let filtered = capexSidebarItems.map(section => ({
    ...section,
    items: [...section.items],
  }));

  // Individual users get access to everything
  if (isIndividual) {
    return filtered;
  }

  // For non-admin users (excluding individual), filter out admin items except Pricing Models
  if (!isAdmin) {
    filtered = filtered.map(section => ({
      ...section,
      items: section.items.filter(item => 
        item.name !== "Team" && 
        item.name !== "Settings" && 
        item.name !== "Pricing"
        // Keep Pricing Models for all users
      ),
    }));
  }

  // Add finance-specific items for finance users
  if (isFinance) {
    filtered[0].items.push({
      name: "Finance Queue",
      icon: <BarChart3 className="w-5 h-5" />,
      href: "/finance",
    });
  }

  return filtered;
}

export default function Sidebar({ user }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();
  const userRole = user?.roles?.[0] || 'individual';
  const sidebar = getSidebarByRole(userRole);
  const { logout } = useAuth();

  const isActive = (href: string) => pathname === href;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className={`bg-white text-gray-900 h-screen flex flex-col transition-all duration-300 border-r border-gray-200 ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Header with Logo and Collapse Button */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <div className="relative">
              <span className="text-xl font-bold text-gray-900">synter</span>
              <span className="text-xl font-bold text-blue-600">ai</span>
              <span className="text-xl font-bold text-gray-900">q</span>
              {/* Colored circles above the 'i's */}
              <div className="absolute -top-1 left-[calc(50%-0.5rem)] w-2 h-2 bg-red-500 rounded-full"></div>
              <div className="absolute -top-1 left-[calc(50%+0.5rem)] w-2 h-2 bg-blue-500 rounded-full"></div>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="text-gray-500 hover:text-gray-900 hover:bg-gray-100 p-2 rounded-full"
        >
          <ChevronLeft className={`h-4 w-4 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} />
        </Button>
      </div>

      {/* User Info */}
      {user && !isCollapsed && (
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white font-medium text-sm">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
              {user.roles && user.roles.length > 0 && (
                <p className="text-xs text-blue-600 font-medium truncate">
                  {user.roles[0].charAt(0).toUpperCase() + user.roles[0].slice(1)}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Sections */}
      <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
        {sidebar.map((section, idx) => (
          <div key={idx}>
            {!isCollapsed && (
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                {section.section}
              </h4>
            )}
            <ul className="space-y-1">
              {section.items.map((item, i) => (
                <li key={i}>
                  {item.name === "Log out" ? (
                    <button
                      onClick={handleLogout}
                      className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors w-full text-left ${
                        'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      {item.icon}
                      {!isCollapsed && <span className="font-medium text-sm">{item.name}</span>}
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                        isActive(item.href)
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      {item.icon}
                      {!isCollapsed && <span className="font-medium text-sm">{item.name}</span>}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
} 
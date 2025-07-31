'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FilePlus,
  FolderKanban,
  CalendarClock,
  TrendingUp,
  Users,
  Settings,
  LogOut,
  BarChart3,
  ChevronLeft,
  ClipboardList
} from "lucide-react";
import { Button } from '@ui/button';
import { useAuth } from '../lib/auth-context';
import { useSidebar } from '../app/context/SidebarContext';
import { cn } from '@/lib/utils';

interface SidebarProps {
  user?: {
    name: string;
    email: string;
    roles?: string[];
  };
}

const capexSidebarItems = [
  { name: "Overview", icon: <LayoutDashboard className="w-5 h-5" />, href: "/dashboard" },
  { name: "Upload AOP", icon: <FilePlus className="w-5 h-5" />, href: "/upload-aop" },
  { name: "CapEx Proposal", icon: <ClipboardList className="w-5 h-5" />, href: "/capex-proposal" },
  { name: "Projects", icon: <FolderKanban className="w-5 h-5" />, href: "/projects" },
  { name: "Approvals", icon: <CalendarClock className="w-5 h-5" />, href: "/approvals" },
  { name: "AI Insights", icon: <TrendingUp className="w-5 h-5" />, href: "/analytics" },
  { name: "Team", icon: <Users className="w-5 h-5" />, href: "/team" },
  { name: "Settings", icon: <Settings className="w-5 h-5" />, href: "/settings" },
  { name: "Log out", icon: <LogOut className="w-5 h-5" />, href: "/logout" },
];

function getSidebarByRole(role: string) {
  const isAdmin = role === "admin";
  const isFinance = role === "finance";
  const isIndividual = role === "individual";

  let filtered = [...capexSidebarItems];

  // Individual users get access to everything
  if (isIndividual) {
    return filtered;
  }

  // For non-admin users (excluding individual), filter out admin items except Pricing Models
  if (!isAdmin) {
    filtered = filtered.filter(item => 
      item.name !== "Team" && 
      item.name !== "Settings" && 
      item.name !== "Pricing"
      // Keep Pricing Models for all users
    );
  }

  // Add finance-specific items for finance users
  if (isFinance) {
    const financeQueueIndex = filtered.findIndex(item => item.name === "AI Insights");
    if (financeQueueIndex !== -1) {
      filtered.splice(financeQueueIndex + 1, 0, {
        name: "Finance Queue",
        icon: <BarChart3 className="w-5 h-5" />,
        href: "/finance",
      });
    }
  }

  return filtered;
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const userRole = user?.roles?.[0] || 'individual';
  const sidebar = getSidebarByRole(userRole);
  const { logout } = useAuth();
  const { isCollapsed, toggleSidebar, setCollapsed } = useSidebar();

  const isActive = (href: string) => pathname === href;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {!isCollapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 sm:hidden"
          onClick={() => setCollapsed(true)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`bg-white text-gray-900 h-screen flex flex-col transition-all duration-500 ease-in-out border-r border-gray-200 shadow-lg
        ${isCollapsed ? 'w-20' : 'w-64'}
        sm:relative sm:z-auto
        fixed top-0 left-0 z-50 sm:translate-x-0
        ${isCollapsed ? '-translate-x-full sm:translate-x-0' : 'translate-x-0'}
      `}>
      {/* Header with Logo and Collapse Button */}
      <div className={cn("flex items-center  p-4 border-b border-gray-200 bg-gradient-to-r from-white to-gray-50", isCollapsed ? 'justify-center' : 'justify-between')}>
        <div className={`flex items-center space-x-2 transition-all duration-500 ease-in-out overflow-hidden ${
          isCollapsed ? 'opacity-0 w-0 delay-0' : 'opacity-100 w-auto delay-200'
        }`}>
          <div className="mt-1 relative whitespace-nowrap">
            <span className="text-xl font-bold text-gray-900 transition-all duration-300 hover:text-gray-700">synter</span>
            <span className="text-xl font-bold text-blue-600 transition-all duration-300 hover:text-blue-700">ai</span>
            <span className="text-xl font-bold text-gray-900 transition-all duration-300 hover:text-gray-700">q</span>
            {/* Animated colored circles above the 'i's */}
            <div className="absolute -top-1 left-[calc(50%-0.5rem)] w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <div className="absolute -top-1 left-[calc(50%+0.5rem)] w-2 h-2 bg-blue-500 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className="text-gray-500 hover:text-gray-900 hover:bg-gray-100 p-2 rounded-full transition-all duration-300 hover:scale-110 hover:shadow-md"
        >
          <ChevronLeft className={`h-4 w-4 transition-all duration-500 ease-in-out ${isCollapsed ? 'rotate-180' : ''}`} />
        </Button>
      </div>

      {/* User Info */}
      {user && (
        <div 
          className={`border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white overflow-hidden ${
            isCollapsed ? 'opacity-0 max-h-0 p-0' : 'opacity-100 max-h-24 p-4'
          }`}
          style={{
            transition: 'opacity 300ms ease-in-out, max-height 300ms ease-in-out, padding 300ms ease-in-out',
            transitionDelay: isCollapsed ? '100ms' : '0ms'
          }}
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md hover:shadow-lg transition-all duration-300 hover:scale-110">
              <span className="text-white font-medium text-sm">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate hover:text-gray-700 transition-colors duration-200 whitespace-nowrap">{user.name}</p>
              <p className="text-xs text-gray-500 truncate hover:text-gray-600 transition-colors duration-200 whitespace-nowrap">{user.email}</p>
              {user.roles && user.roles.length > 0 && (
                <p className="text-xs text-blue-600 font-medium truncate hover:text-blue-700 transition-colors duration-200 whitespace-nowrap">
                  {user.roles[0].charAt(0).toUpperCase() + user.roles[0].slice(1)}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Items */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {sidebar.map((item, i) => (
            <li key={i} className="animate-slide-in" style={{animationDelay: `${i * 0.1}s`}}>
              {item.name === "Log out" ? (
                <button
                  onClick={handleLogout}
                  className={`flex items-center rounded-lg transition-all duration-300 w-full text-left group hover:shadow-md hover:scale-105 ${
                    isCollapsed ? 'px-5 py-3 justify-center' : 'space-x-3 px-3 py-2'
                  } text-gray-600 hover:text-red-600 hover:bg-red-50`}
                >
                  <div className="transition-transform duration-300 group-hover:rotate-12">
                    {item.icon}
                  </div>
                  <span 
                    className={`font-medium text-sm whitespace-nowrap overflow-hidden ${
                      isCollapsed ? 'opacity-0 max-w-0' : 'opacity-100 max-w-xs'
                    }`}
                    style={{
                      transition: 'opacity 300ms ease-in-out, max-width 300ms ease-in-out',
                      transitionDelay: isCollapsed ? '100ms' : '0ms'
                    }}
                  >{item.name}</span>
                </button>
              ) : (
                <Link
                  href={item.href}
                  className={`flex items-center rounded-lg transition-all duration-300 group hover:shadow-md hover:scale-105 ${
                    isCollapsed ? 'px-5 py-3 justify-center' : 'space-x-3 px-3 py-2'
                  } ${
                    isActive(item.href)
                      ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 border border-blue-200 shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100'
                  }`}
                >
                  <div className={`transition-all duration-300 ${isActive(item.href) ? 'text-blue-600 scale-110' : 'group-hover:scale-110 group-hover:text-blue-500'}`}>
                    {item.icon}
                  </div>
                  <span 
                    className={`font-medium text-sm whitespace-nowrap overflow-hidden ${
                      isCollapsed ? 'opacity-0 max-w-0' : 'opacity-100 max-w-xs'
                    }`}
                    style={{
                      transition: 'opacity 300ms ease-in-out, max-width 300ms ease-in-out',
                      transitionDelay: isCollapsed ? '100ms' : '0ms'
                    }}
                  >{item.name}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
      </div>
    </>
  );
} 
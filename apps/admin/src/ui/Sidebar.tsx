'use client';

import { cn } from '@synteraiq/design-system';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@synteraiq/design-system";
import {
  BarChart3,
  Bot,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  ClipboardList,
  Clock,
  FilePlus,
  FolderKanban,
  Home,
  LogOut,
  MessageSquare,
  Mic,
  Plus,
  Settings,
  ShieldCheck,
  TrendingUp,
  UserCog
} from "lucide-react";
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSidebar } from '../providers/SidebarContext';
import { useAuth } from '@/src/providers/AuthContext';
import { useSlug } from '@/src/providers/SlugContext';
import { useEffect, useState } from 'react';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

interface SidebarProps {
  user?: {
    name: string;
    email: string;
    roles?: string[];
  };
}

/**
 * Renders the sidebar component with user-specific navigation items.
 * @param {SidebarProps} props - The props object containing the user object.
 * @param {string} props.user.name - The name of the user.
 * @param {string} props.user.email - The email of the user.
 * @param {string[]} props.user.roles - The roles of the user.
 * @returns {JSX.Element} The rendered sidebar component.
 */
export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const userRole = user?.roles?.[0] || 'individual';
  const router = useRouter();
  const { isCollapsed, toggleSidebar, setCollapsed } = useSidebar();
  const slugContext = useSlug();
  const [accountSlug, setAccountSlug] = useState<string>('');
  const [isSlugLoaded, setIsSlugLoaded] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    'History': false,
    'CapExIQ': false,
    'Platform': false,
  });
  const { user: authUser } = useAuth();
  const { hasPermissions, WithPermissions } = usePermissions();
  // Get account slug from localStorage
  useEffect(() => {
    if (authUser) {
      setAccountSlug(authUser.account_slug || '');
    }
    setIsSlugLoaded(true);
  }, []);

  // Helper to build paths with slug if available
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    // Fallback to localStorage slug
    if (accountSlug) {
      if (path === '/' || path === '') {
        return `/${accountSlug}`;
      }
      const cleanPath = path.startsWith('/') ? path.slice(1) : path;
      return `/${accountSlug}/${cleanPath}`;
    }
    // Last fallback - just return the path
    return path;
  };

  type SidebarItem = {
    name: string;
    icon: React.ReactElement;
    href: string;
    onClick?: () => void;
    type?: 'primary' | 'section' | 'subsection';
    children?: SidebarItem[];
    isCollapsible?: boolean;
  };

  // Primary actions at the top
  const primaryActions: SidebarItem[] = [
    { name: "New Session", icon: <Plus className="w-5 h-5" />, href: buildPath("/new"), type: 'primary' },
    { name: "Ask AI", icon: <MessageSquare className="w-5 h-5" />, href: buildPath("/ask"), type: 'primary' },
    { name: "Voice Assistant", icon: <Mic className="w-5 h-5" />, href: buildPath("/voice"), type: 'primary' },
  ];

  // History section
  const historySection: SidebarItem = {
    name: "History",
    icon: <Clock className="w-5 h-5" />,
    href: buildPath("/history"),
    type: 'section',
    isCollapsible: true,
    children: [
      // These would be dynamically populated from user's history
      { name: "Today", icon: <></>, href: "#", type: 'subsection' },
      { name: "Yesterday", icon: <></>, href: "#", type: 'subsection' },
      { name: "Last 7 days", icon: <></>, href: "#", type: 'subsection' },
    ]
  };

  // Main navigation items
  const mainNavigation: SidebarItem[] = [
    { name: "Home", icon: <Home className="w-5 h-5" />, href: buildPath("/"), type: 'section' },
  ];

  // IQ Modules section
  const iqModules: SidebarItem[] = [
    {
      name: "CapExIQ",
      icon: <TrendingUp className="w-5 h-5" />,
      href: buildPath("/finance/capex"),
      type: 'section',
      isCollapsible: true,
      children: [
        { name: "Projects", icon: <FolderKanban className="w-4 h-4" />, href: buildPath("/finance/capex/projects") },
        { name: "Proposals", icon: <ClipboardList className="w-4 h-4" />, href: buildPath("/finance/capex/proposals") },
        { name: "Approvals", icon: <CalendarClock className="w-4 h-4" />, href: buildPath("/finance/capex/approvals") },
        { name: "AOP Upload", icon: <FilePlus className="w-4 h-4" />, href: buildPath("/finance/capex/aop") },
      ]
    },
    // Add other IQ modules here as needed
  ];

  // Platform section
  const platformSection: SidebarItem[] = [
    {
      name: "Platform",
      icon: <Settings className="w-5 h-5" />,
      href: buildPath("/platform"),
      type: 'section',
      isCollapsible: true,
      children: [
        { name: "Account", icon: <Settings className="w-4 h-4" />, href: buildPath("/account") },
        { name: "Governance", icon: <ShieldCheck className="w-4 h-4" />, href: buildPath("/account/governance") },
        { name: "Workspaces", icon: <Building2 className="w-4 h-4" />, href: buildPath("/workspaces") },
      ]
    }
  ];

  // Combine all sidebar items
  const capexSidebarItems: SidebarItem[] = [
    ...primaryActions,
    historySection,
    ...mainNavigation,
    ...iqModules,
    ...platformSection,
  ];

  const isActive = (href: string) => pathname === href;

  const getSidebarByRole = (role: string) => {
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
      const financeQueueIndex = filtered.findIndex(item => item.name === "AI Analytics");
      if (financeQueueIndex !== -1) {
        filtered.splice(financeQueueIndex + 1, 0, {
          name: "Finance Queue",
          icon: <BarChart3 className="w-5 h-5" />,
          href: buildPath("/finance"),
        });
      }
    }

    return filtered;
  }

  const sidebar = getSidebarByRole(userRole);

  const toggleSection = (sectionName: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionName]: !prev[sectionName]
    }));
  };

  const handleLogout = async () => {
    try {
      router.push('/auth/signin');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {!isCollapsed && (
        <div
          className="fixed inset-0 bg-foreground/50 z-40 sm:hidden"
          onClick={() => setCollapsed(true)}
        />
      )}

      {/* Sidebar */}
      <div className={`bg-background text-foreground h-screen flex flex-col transition-all duration-300 ease-in-out border-r border-border shadow-lg
        ${isCollapsed ? 'w-20' : 'w-64'}
        sm:relative sm:z-auto
        fixed top-0 left-0 z-50 sm:translate-x-0
        ${isCollapsed ? '-translate-x-full sm:translate-x-0' : 'translate-x-0'}
      `}>
        {/* Header with Logo and Collapse Button */}
        <div className={cn("flex items-center h-12 mt-1.5 px-4  border-b border-border bg-gradient-to-r from-background to-muted/20", isCollapsed ? 'justify-center' : 'justify-between')}>
          <div className={`flex items-center space-x-2 transition-all duration-300 ease-in-out overflow-hidden ${isCollapsed ? 'opacity-0 w-0' : 'opacity-100 w-auto'
            }`}>
            <div className="mt-1 relative whitespace-nowrap">
              <span className="text-xl font-bold text-foreground transition-colors duration-200 hover:text-muted-foreground">synter</span>
              <span className="text-xl font-bold text-primary transition-colors duration-200 hover:text-primary/80">ai</span>
              <span className="text-xl font-bold text-foreground transition-colors duration-200 hover:text-muted-foreground">q</span>
              {/* Animated colored circles above the 'i's */}
              <div className="absolute -top-1 left-[calc(50%-0.5rem)] w-2 h-2 bg-destructive rounded-full animate-pulse"></div>
              <div className="absolute -top-1 left-[calc(50%+0.5rem)] w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="text-muted-foreground hover:text-foreground hover:bg-muted p-2 rounded-full transition-colors duration-200"
          >
            <ChevronLeft className={`h-4 w-4 transition-transform duration-300 ease-in-out ${isCollapsed ? 'rotate-180' : ''}`} />
          </Button>
        </div>


        {/* Navigation Items */}
        <nav className="flex-1 p-2 overflow-y-auto pb-0">
          <ul className="space-y-1">
            {sidebar.map((item, i) => {
              // Render primary action buttons
              if (item.type === 'primary') {
                return (
                  <li key={i}>
                    <Link
                      href={item.href}
                      title={item.name}
                      className={`flex items-center rounded-lg transition-colors duration-200 group mb-1 ${
                        isCollapsed ? 'px-3 py-2 justify-center' : 'space-x-3 px-3 py-2'
                      } ${
                        item.name === 'Ask AI'
                          ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                          : item.name === 'Voice Assistant'
                          ? 'bg-primary/10 text-primary hover:bg-primary/20'
                          : 'bg-muted hover:bg-muted/80'
                      }`}
                    >
                      <div className="flex-shrink-0">
                        {item.icon}
                      </div>
                      {!isCollapsed && (
                        <span className="font-medium text-sm">{item.name}</span>
                      )}
                    </Link>
                  </li>
                );
              }

              // Render sections with optional children
              if (item.type === 'section' || item.isCollapsible) {
                const isExpanded = expandedSections[item.name] ?? false;
                const hasChildren = item.children && item.children.length > 0;

                return (
                  <li key={i} className={item.type === 'section' && i > 0 ? 'pt-2' : ''}>
                    {/* Add separator before certain sections */}
                    {(item.name === 'History' || item.name === 'Home') && (
                      <div className="border-t border-border my-2" />
                    )}

                    <button
                      onClick={() => hasChildren ? toggleSection(item.name) : router.push(item.href)}
                      title={item.name}
                      className={`w-full flex items-center rounded-lg transition-colors duration-200 group ${
                        isCollapsed ? 'px-3 py-2 justify-center' : 'px-3 py-2'
                      } ${
                        isActive(item.href)
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">{item.icon}</div>
                          {!isCollapsed && (
                            <span className="font-medium text-sm">{item.name}</span>
                          )}
                        </div>
                        {!isCollapsed && hasChildren && (
                          <ChevronRight
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isExpanded ? 'rotate-90' : ''
                            }`}
                          />
                        )}
                      </div>
                    </button>

                    {/* Render children if expanded */}
                    {!isCollapsed && hasChildren && isExpanded && (
                      <ul className="mt-1 ml-4 space-y-0.5">
                        {item.children!.map((child, childIndex) => (
                          <li key={childIndex}>
                            <Link
                              href={child.href}
                              className={`flex items-center space-x-2 px-3 py-1.5 rounded-md transition-colors text-sm ${
                                isActive(child.href)
                                  ? 'bg-primary/10 text-primary'
                                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                              }`}
                            >
                              {child.icon}
                              <span>{child.name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Add separator after Platform section */}
                    {item.name === 'Platform' && (
                      <div className="border-t border-border my-2" />
                    )}
                  </li>
                );
              }

              // Regular navigation items
              return (
                <li key={i}>
                  <Link
                    href={item.href}
                    title={item.name}
                    className={`flex items-center rounded-lg transition-colors duration-200 group ${
                      isCollapsed ? 'px-3 py-2 justify-center' : 'space-x-3 px-3 py-2'
                    } ${
                      isActive(item.href)
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }`}
                  >
                    <div className="flex-shrink-0">{item.icon}</div>
                    {!isCollapsed && (
                      <span className="font-medium text-sm">{item.name}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Dropdown at Bottom */}
        {user && (
          <div className="border-t border-border">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start hover:bg-muted h-auto p-3 relative"
                  )}
                >
                  <motion.div
                    className="flex items-center w-full"
                    animate={{
                      justifyContent: isCollapsed ? "center" : "flex-start"
                    }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-foreground font-medium text-sm">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <AnimatePresence mode="wait">
                      {!isCollapsed && (
                        <motion.div
                          className="flex items-center flex-1 overflow-hidden"
                          initial={{ opacity: 0, maxWidth: 0 }}
                          animate={{ opacity: 1, maxWidth: "100%" }}
                          exit={{ opacity: 0, maxWidth: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                        >
                          <div className="flex-1 ml-3 text-left min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                          </div>
                          <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="top" className="w-56">
                <div className="flex items-center gap-2 px-3 py-2 border-b border-border">
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                    <span className="text-primary font-medium text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-foreground truncate">{user.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                    {user.roles && user.roles.length > 0 ? (
                      <div className="text-xs text-primary font-medium truncate">
                        {user.roles[0].charAt(0).toUpperCase() + user.roles[0].slice(1)}
                      </div>
                    ) : (
                      <div className="text-xs text-amber-600 dark:text-amber-400 font-medium truncate">
                        Pending Access
                      </div>
                    )}
                  </div>
                </div>
                <WithPermissions
                  requiredPermissions={[PERMISSIONS.USER.READ]}
                >
                  <DropdownMenuItem className="cursor-pointer">
                    <UserCog className="w-4 h-4 mr-2" />
                    <span>Account settings</span>
                  </DropdownMenuItem>
                </WithPermissions>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </>
  );
} 
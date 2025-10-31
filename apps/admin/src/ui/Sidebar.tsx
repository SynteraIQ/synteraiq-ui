'use client';

import { cn } from '@synteraiq/design-system';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@synteraiq/design-system";
import {
  BarChart3,
  BookOpen,
  Bot,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  CirclePlus,
  ClipboardList,
  FilePlus,
  FolderKanban,
  LogOut,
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
import { useFetchPlaybookByCode } from '@/src/hooks/useFetchPlaybookByCode';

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
  const { user: authUser, logout, isAzureAuthenticated, isBackendAuthenticated } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { hasPermissions, WithPermissions } = usePermissions();

  // Fetch CapEx playbook to get dynamic slug
  const { data: capexPlaybook } = useFetchPlaybookByCode('CAPEX');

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
  };

  // Build sidebar items dynamically to ensure paths are updated
  // Get dynamic playbook slug, fallback to 'capex' if not loaded
  const capexPlaybookSlug = capexPlaybook?.slug || 'capex';

  console.log('[Sidebar] CapEx Playbook:', {
    id: capexPlaybook?.id,
    slug: capexPlaybook?.slug,
    name: capexPlaybook?.name,
    fallbackUsed: !capexPlaybook?.slug
  });

  const capexSidebarItems: SidebarItem[] = [
    // { name: "Chats", icon: <MessagesSquare className="w-5 h-5" />, href: "/chats" }, // Hidden - redundant with IQ modules
    { name: "AI CapEx Assistant", icon: <Bot className="w-5 h-5" />, href: buildPath(`/playbooks/${capexPlaybookSlug}`) },
    { name: "Upload AOP", icon: <FilePlus className="w-5 h-5" />, href: buildPath(`/playbooks/${capexPlaybookSlug}/aop`) },
    { name: "Projects", icon: <FolderKanban className="w-5 h-5" />, href: buildPath(`/playbooks/${capexPlaybookSlug}/projects`) },
    { name: "CapEx Proposal", icon: <ClipboardList className="w-5 h-5" />, href: buildPath(`/playbooks/${capexPlaybookSlug}/proposals`) },
    { name: "Approvals", icon: <CalendarClock className="w-5 h-5" />, href: buildPath(`/playbooks/${capexPlaybookSlug}/approvals`) },
    // { name: "AI Analytics", icon: <TrendingUp className="w-5 h-5" />, href: `/analytics` }, // Coming Soon
    { name: "Account", icon: <Settings className="w-5 h-5" />, href: buildPath("/account") },
    // { name: "Workspaces", icon: <Building2 className="w-5 h-5" />, href: buildPath("/workspaces") }, // Hidden
    { name: "AI Assistants", icon: <BookOpen className="w-5 h-5" />, href: buildPath("/playbooks") },
    { name: "Governance", icon: <ShieldCheck className="w-5 h-5" />, href: buildPath("/governance") },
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


  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      console.log('[Sidebar] Starting logout...', { 
        isAzureAuthenticated, 
        isBackendAuthenticated,
        user: authUser?.email 
      });
      
      await logout();
      // logout() handles its own redirect to sign-in page
      
    } catch (error) {
      console.error('[Sidebar] Logout error:', error);
      
      // Fallback: redirect to signin page
      router.push('/auth/signin?message=Logout failed. Please try again.');
    } finally {
      setIsLoggingOut(false);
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
        <nav className="flex-1 p-4 overflow-y-auto pb-0">
          <ul className="space-y-1">
            {sidebar.map((item, i) => {
              // Map navigation items to permission modules and actions
              const getPermissionConfig = (name: string, href: string) => {
                if (href.includes('/aop') || name === 'Upload AOP') {
                  return [PERMISSIONS.CAPEX_PROJECT.READ];
                }
                if (href.includes('/proposals') || name === 'CapEx Proposal') {
                  return [PERMISSIONS.CAPEX_PROPOSAL.READ];
                }
                if (href.includes('/approvals') || name === 'Approvals') {
                  return [PERMISSIONS.CAPEX_APPROVAL.READ];
                }

                // if (href.includes('/analytics') || name === 'AI Analytics') {
                //   return { module: 'aop_management' as const, action: 'read' as const };
                // }
                // Allow all users access to basic navigation like IQ Advisors, New Chat, etc.
                return null;
              };

              const requiredPermissions = getPermissionConfig(item.name, item.href);

              const navItem = (
                <li key={i}>
                  {item.onClick ? (
                    <button
                      title={item.name}
                      onClick={item.onClick}
                      className={`w-full flex items-center rounded-lg transition-colors duration-200 group ${isCollapsed ? 'px-5 py-3 justify-center' : 'space-x-3 px-3 py-2'
                        } ${isActive(item.href)
                          ? 'bg-gradient-to-r from-primary/10 to-primary/20 text-primary border border-primary/30 shadow-md'
                          : 'text-muted-foreground hover:text-foreground hover:bg-gradient-to-r hover:from-muted hover:to-muted/80'
                        }`}
                    >
                      <div className={`transition-colors duration-200 ${isActive(item.href) ? 'text-primary' : 'group-hover:text-primary'}`}>
                        {item.icon}
                      </div>
                      <span
                        className={`font-medium text-sm whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${isCollapsed ? 'opacity-0 max-w-0' : 'opacity-100 max-w-xs'
                          }`}
                      >{item.name}</span>
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      title={item.name}
                      className={`flex items-center rounded-lg transition-colors duration-200 group ${isCollapsed ? 'px-5 py-3 justify-center' : 'space-x-3 px-3 py-2'
                        } ${isActive(item.href)
                          ? 'bg-gradient-to-r from-primary/10 to-primary/20 text-primary border border-primary/30 shadow-md'
                          : 'text-muted-foreground hover:text-foreground hover:bg-gradient-to-r hover:from-muted hover:to-muted/80'
                        }`}
                    >
                      <div className={`transition-colors duration-200 ${isActive(item.href) ? 'text-primary' : 'group-hover:text-primary'}`}>
                        {item.icon}
                      </div>
                      <span
                        className={`font-medium text-sm whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${isCollapsed ? 'opacity-0 max-w-0' : 'opacity-100 max-w-xs'
                          }`}
                      >{item.name}</span>
                    </Link>
                  )}
                </li>
              );

              // If no permission config, show the item (for basic navigation)
              if (!requiredPermissions) {
                return navItem;
              }

              // Otherwise, wrap with permission guard
              return (
                <WithPermissions
                  key={i}
                  requiredPermissions={requiredPermissions}
                >
                  {navItem}
                </WithPermissions>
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
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? (
                    <>
                      <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-destructive border-t-transparent" />
                      <span>Logging out...</span>
                    </>
                  ) : (
                    <>
                      <LogOut className="w-4 h-4 mr-2" />
                      <span>Log out</span>
                    </>
                  )}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </>
  );
} 
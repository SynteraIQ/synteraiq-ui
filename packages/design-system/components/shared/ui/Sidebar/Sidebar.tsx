import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../../utils";

const sidebarVariants = cva(
  [
    "flex flex-col h-full bg-card border-r border-border transition-all duration-300"
  ],
  {
    variants: {
      width: {
        collapsed: "w-16",
        expanded: "w-64"
      },
      variant: {
        default: "bg-white border-gray-200",
        dark: "bg-gray-900 border-gray-800"
      }
    },
    defaultVariants: {
      width: "expanded",
      variant: "default"
    }
  }
);

const sidebarItemVariants = cva(
  [
    "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200",
    "hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
    "group relative"
  ],
  {
    variants: {
      variant: {
        default: "text-gray-700 hover:text-gray-900 hover:bg-gray-100",
        active: "bg-primary text-white hover:bg-primary/90",
        ghost: "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
      },
      size: {
        sm: "px-2 py-1.5 text-xs",
        default: "px-3 py-2 text-sm", 
        lg: "px-4 py-3 text-base"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);

export interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  onClick?: () => void;
  badge?: string | number;
  active?: boolean;
  children?: SidebarItem[];
}

export interface SidebarProps extends VariantProps<typeof sidebarVariants> {
  /**
   * Array of navigation items
   */
  items?: SidebarItem[];
  /**
   * Whether the sidebar is collapsed
   */
  collapsed?: boolean;
  /**
   * Callback when collapse state changes
   */
  onCollapseChange?: (collapsed: boolean) => void;
  /**
   * Custom header content
   */
  header?: React.ReactNode;
  /**
   * Custom footer content  
   */
  footer?: React.ReactNode;
  /**
   * Custom children content (replaces items when provided)
   */
  children?: React.ReactNode;
  /**
   * Additional className
   */
  className?: string;
}

/**
 * Enhanced Sidebar component with improved icon visibility and navigation clarity.
 * 
 * @example
 * ```tsx
 * <Sidebar
 *   items={[
 *     {
 *       id: "dashboard",
 *       label: "Dashboard", 
 *       icon: <DashboardIcon />,
 *       href: "/dashboard",
 *       active: true
 *     },
 *     {
 *       id: "projects",
 *       label: "Projects",
 *       icon: <ProjectsIcon />,
 *       href: "/projects",
 *       badge: 5
 *     }
 *   ]}
 *   collapsed={false}
 * />
 * ```
 */
const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(
  ({ 
    items = [],
    collapsed = false,
    onCollapseChange,
    header,
    footer,
    children,
    width,
    variant = "default",
    className,
    ...props 
  }, ref) => {
    const [internalCollapsed, setInternalCollapsed] = React.useState(collapsed);
    
    const isCollapsed = collapsed !== undefined ? collapsed : internalCollapsed;
    
    const handleToggleCollapse = () => {
      const newCollapsed = !isCollapsed;
      setInternalCollapsed(newCollapsed);
      onCollapseChange?.(newCollapsed);
    };

    const renderSidebarItem = (item: SidebarItem, level: number = 0) => {
      const isActive = item.active;
      
      return (
        <div key={item.id}>
          <button
            onClick={() => {
              if (item.onClick) {
                item.onClick();
              } else if (item.href) {
                // Handle navigation - would integrate with your router
                console.log(`Navigate to: ${item.href}`);
              }
            }}
            className={cn(
              sidebarItemVariants({ 
                variant: isActive ? "active" : "default" 
              }),
              {
                "justify-center": isCollapsed,
                "pl-6": level > 0 && !isCollapsed
              }
            )}
            title={isCollapsed ? item.label : undefined}
          >
            {/* Enhanced Icon Container */}
            <div className={cn(
              "flex items-center justify-center flex-shrink-0",
              isCollapsed ? "w-6 h-6" : "w-5 h-5 mr-3",
              {
                "p-1 bg-white/20 rounded": isActive && isCollapsed,
                "text-current": !isActive,
                "text-white": isActive
              }
            )}>
              {item.icon}
            </div>
            
            {/* Label */}
            {!isCollapsed && (
              <span className="flex-1 text-left truncate">
                {item.label}
              </span>
            )}
            
            {/* Badge */}
            {!isCollapsed && item.badge && (
              <span className={cn(
                "ml-2 px-2 py-0.5 text-xs rounded-full",
                isActive 
                  ? "bg-white/20 text-white" 
                  : "bg-gray-200 text-gray-700"
              )}>
                {item.badge}
              </span>
            )}
            
            {/* Tooltip for collapsed state */}
            {isCollapsed && (
              <div className={cn(
                "absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded",
                "opacity-0 group-hover:opacity-100 transition-opacity duration-200",
                "pointer-events-none z-50 whitespace-nowrap"
              )}>
                {item.label}
                {item.badge && (
                  <span className="ml-1 px-1 py-0.5 bg-white/20 rounded text-xs">
                    {item.badge}
                  </span>
                )}
              </div>
            )}
          </button>
          
          {/* Submenu items */}
          {!isCollapsed && item.children && (
            <div className="ml-4 mt-1 space-y-1">
              {item.children.map(child => renderSidebarItem(child, level + 1))}
            </div>
          )}
        </div>
      );
    };

    return (
      <div
        ref={ref}
        className={cn(
          sidebarVariants({ 
            width: isCollapsed ? "collapsed" : "expanded",
            variant 
          }),
          className
        )}
        {...props}
      >
        {/* Header */}
        {header && (
          <div className={cn(
            "p-4 border-b border-border",
            isCollapsed && "px-2"
          )}>
            {header}
          </div>
        )}

        {/* Navigation Items or Custom Children */}
        {children ? (
          <div className="flex-1 overflow-hidden min-w-0">
            {children}
          </div>
        ) : (
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {items.map(item => renderSidebarItem(item))}
          </nav>
        )}

        {/* Footer */}
        {footer && (
          <div className={cn(
            "p-4 border-t border-border mt-auto",
            isCollapsed && "px-2"
          )}>
            {footer}
          </div>
        )}

        {/* Collapse Toggle */}
        <button
          onClick={handleToggleCollapse}
          className={cn(
            "absolute -right-3 top-8 w-6 h-6 bg-white border border-gray-300 rounded-full",
            "flex items-center justify-center hover:bg-gray-50 transition-colors",
            "shadow-sm z-10"
          )}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg 
            className={cn(
              "w-3 h-3 transition-transform duration-200",
              isCollapsed ? "rotate-0" : "rotate-180"
            )}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M9 5l7 7-7 7" 
            />
          </svg>
        </button>
      </div>
    );
  }
);

Sidebar.displayName = "Sidebar";

export { Sidebar, sidebarVariants, sidebarItemVariants };
export type { VariantProps };
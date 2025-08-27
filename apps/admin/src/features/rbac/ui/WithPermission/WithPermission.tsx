'use client';

import React, { ReactNode } from 'react';
import { AlertTriangle, Lock, Loader2 } from 'lucide-react';
import { usePermissionGuard, PermissionContext } from '../../hooks/usePermissionGuard';
import { ModuleType, ActionType } from '../../model/types';

interface WithPermissionProps {
  /** The module to check permissions for */
  module: ModuleType;
  
  /** The specific action to check */
  action: ActionType;
  
  /** Additional context for the permission check */
  context?: PermissionContext;
  
  /** The content to render if permission is granted */
  children: ReactNode;
  
  /** Custom fallback component when permission is denied */
  fallback?: ReactNode;
  
  /** Custom loading component */
  loadingComponent?: ReactNode;
  
  /** Custom error component */
  errorComponent?: ReactNode;
  
  /** Show reason for denial (useful for debugging) */
  showDenialReason?: boolean;
  
  /** Override current user ID (useful for testing) */
  currentUserId?: string;
  
  /** Disable the permission check (useful for admin override) */
  disabled?: boolean;

  /** Render mode when permission is denied */
  denialMode?: 'hide' | 'show-placeholder' | 'show-disabled';
  
  /** Additional CSS classes for styling */
  className?: string;
}

/**
 * Higher-Order Component for permission-based conditional rendering
 * 
 * Usage examples:
 * 
 * Basic usage:
 * <WithPermission module="proposal_management" action="create">
 *   <CreateProposalButton />
 * </WithPermission>
 * 
 * With context:
 * <WithPermission 
 *   module="proposal_management" 
 *   action="edit" 
 *   context={{ owner_id: proposal.created_by }}
 * >
 *   <EditButton />
 * </WithPermission>
 * 
 * With custom fallback:
 * <WithPermission 
 *   module="user_management" 
 *   action="create"
 *   fallback={<div>You need admin access to create users</div>}
 * >
 *   <CreateUserButton />
 * </WithPermission>
 */
export function WithPermission({
  module,
  action,
  context,
  children,
  fallback,
  loadingComponent,
  errorComponent,
  showDenialReason = false,
  currentUserId,
  disabled = false,
  denialMode = 'hide',
  className
}: WithPermissionProps) {
  const { allowed, loading, reason, error } = usePermissionGuard(
    module,
    action,
    context,
    { 
      enabled: !disabled,
      currentUserId 
    }
  );

  // If disabled, always show content
  if (disabled) {
    return <div className={className}>{children}</div>;
  }

  // Show loading state
  if (loading) {
    if (loadingComponent) {
      return <div className={className}>{loadingComponent}</div>;
    }
    
    // For hide mode, don't show loading state at all
    if (denialMode === 'hide') {
      return null;
    }
    
    // For other modes, show a subtle loading indicator
    return (
      <div className={`flex items-center gap-2 opacity-50 ${className || ''}`}>
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm text-muted-foreground">Checking permissions...</span>
      </div>
    );
  }

  // Show error state
  if (error) {
    if (errorComponent) {
      return <div className={className}>{errorComponent}</div>;
    }
    
    return (
      <div className={`flex items-center gap-2 text-destructive ${className || ''}`}>
        <AlertTriangle className="h-4 w-4" />
        <span className="text-sm">Permission check failed</span>
      </div>
    );
  }

  // Permission granted - show content
  if (allowed) {
    return <div className={className}>{children}</div>;
  }

  // Permission denied - handle based on denial mode
  switch (denialMode) {
    case 'hide':
      return null;
      
    case 'show-disabled':
      return (
        <div className={`opacity-50 pointer-events-none ${className || ''}`}>
          {children}
        </div>
      );
      
    case 'show-placeholder':
      if (fallback) {
        return <div className={className}>{fallback}</div>;
      }
      
      return (
        <div className={`flex items-center gap-2 text-muted-foreground p-2 rounded border border-dashed ${className || ''}`}>
          <Lock className="h-4 w-4" />
          <div className="flex flex-col">
            <span className="text-sm">Access Restricted</span>
            {showDenialReason && reason && (
              <span className="text-xs opacity-75">{reason}</span>
            )}
          </div>
        </div>
      );
      
    default:
      return null;
  }
}

/**
 * Specialized permission component for buttons
 * Automatically handles disabled state and tooltip
 */
interface WithPermissionButtonProps extends Omit<WithPermissionProps, 'denialMode' | 'children'> {
  children: React.ReactElement;
  /** Tooltip text when permission is denied */
  deniedTooltip?: string;
}

export function WithPermissionButton({
  children,
  deniedTooltip,
  ...permissionProps
}: WithPermissionButtonProps) {
  const { allowed, loading } = usePermissionGuard(
    permissionProps.module,
    permissionProps.action,
    permissionProps.context,
    { 
      enabled: !permissionProps.disabled,
      currentUserId: permissionProps.currentUserId 
    }
  );

  if (permissionProps.disabled || allowed) {
    return children;
  }

  // Clone the button and add disabled state
  return React.cloneElement(children as React.ReactElement<any>, {
    disabled: true,
    title: deniedTooltip || 'You do not have permission for this action',
    className: `${(children as React.ReactElement<any>).props.className || ''} opacity-50 cursor-not-allowed`
  });
}

/**
 * Permission wrapper for form fields
 * Shows field as readonly when permission is denied
 */
interface WithPermissionFieldProps extends Omit<WithPermissionProps, 'denialMode' | 'children'> {
  children: React.ReactElement;
  /** Show field as readonly instead of hiding */
  readOnlyWhenDenied?: boolean;
}

export function WithPermissionField({
  children,
  readOnlyWhenDenied = true,
  ...permissionProps
}: WithPermissionFieldProps) {
  const { allowed, loading } = usePermissionGuard(
    permissionProps.module,
    permissionProps.action,
    permissionProps.context,
    { 
      enabled: !permissionProps.disabled,
      currentUserId: permissionProps.currentUserId 
    }
  );

  if (loading) {
    return React.cloneElement(children as React.ReactElement<any>, {
      disabled: true,
      placeholder: 'Checking permissions...'
    });
  }

  if (permissionProps.disabled || allowed) {
    return children;
  }

  if (!readOnlyWhenDenied) {
    return null;
  }

  // Make field readonly
  return React.cloneElement(children as React.ReactElement<any>, {
    readOnly: true,
    disabled: true,
    className: `${(children as React.ReactElement<any>).props.className || ''} opacity-75`
  });
}

/**
 * Utility component for debugging permissions
 * Shows current permission state (useful in development)
 */
interface PermissionDebugProps {
  module: ModuleType;
  action: ActionType;
  context?: PermissionContext;
  currentUserId?: string;
}

export function PermissionDebug({ module, action, context, currentUserId }: PermissionDebugProps) {
  const { allowed, loading, reason, error } = usePermissionGuard(
    module,
    action,
    context,
    { currentUserId }
  );

  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-background border border-border rounded-lg p-3 shadow-lg max-w-sm">
      <div className="text-sm font-mono space-y-1">
        <div className="font-semibold">Permission Debug</div>
        <div>Module: {module}</div>
        <div>Action: {action}</div>
        {context && (
          <div>Context: {JSON.stringify(context, null, 2)}</div>
        )}
        <div>User: {currentUserId || 'user-spg-001'}</div>
        <div className={`font-semibold ${allowed ? 'text-green-600' : 'text-red-600'}`}>
          Status: {loading ? 'Loading...' : allowed ? 'ALLOWED' : 'DENIED'}
        </div>
        {reason && <div>Reason: {reason}</div>}
        {error && <div className="text-red-600">Error: {error.message}</div>}
      </div>
    </div>
  );
}
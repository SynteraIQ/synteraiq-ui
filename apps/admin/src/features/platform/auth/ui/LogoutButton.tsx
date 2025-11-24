'use client';

import React, { useState } from 'react';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { Button } from '@synteraiq/design-system';
import { LogOut, Loader2 } from 'lucide-react';

interface LogoutButtonProps {
  variant?: 'default' | 'ghost' | 'outline' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  showText?: boolean;
  className?: string;
  silent?: boolean; // If true, performs silent logout (no Azure redirect)
}

export function LogoutButton({
  variant = 'ghost',
  size = 'md',
  showIcon = true,
  showText = true,
  className = '',
  silent = false,
}: LogoutButtonProps) {
  const { logout, silentLogout, isAzureAuthenticated, isBackendAuthenticated } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      
      if (silent) {
        console.log('[LogoutButton] Performing silent logout...');
        await silentLogout();
        // For silent logout, we need to manually redirect
        window.location.href = '/auth/signin';
      } else {
        console.log('[LogoutButton] Performing full logout...');
        await logout();
        // Regular logout handles its own redirect
      }
    } catch (error) {
      console.error('[LogoutButton] Logout failed:', error);
      // Fallback: redirect to signin page
      window.location.href = '/auth/signin';
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getButtonText = () => {
    if (isLoggingOut) {
      if (isAzureAuthenticated && !silent) {
        return 'Signing out...';
      }
      return 'Logging out...';
    }
    
    if (isAzureAuthenticated && !silent) {
      return 'Sign Out';
    }
    return 'Log Out';
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'h-8 px-3 text-sm';
      case 'lg':
        return 'h-12 px-6 text-base';
      default:
        return 'h-10 px-4 text-sm';
    }
  };

  return (
    <Button
      variant={variant}
      onClick={handleLogout}
      disabled={isLoggingOut}
      className={`${getSizeClasses()} ${className} flex items-center gap-2`}
      title={`${silent ? 'Silent logout' : 'Full logout'} - ${isAzureAuthenticated ? 'Azure SSO' : 'Regular'} user`}
    >
      {isLoggingOut ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        showIcon && <LogOut className="h-4 w-4" />
      )}
      {showText && getButtonText()}
    </Button>
  );
}

/**
 * Logout Menu Item Component
 * For use in dropdown menus or navigation
 */
interface LogoutMenuItemProps {
  onClick?: () => void;
  silent?: boolean;
  className?: string;
}

export function LogoutMenuItem({ onClick, silent = false, className = '' }: LogoutMenuItemProps) {
  const { logout, silentLogout, isAzureAuthenticated } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      
      // Call custom onClick if provided
      if (onClick) {
        onClick();
      }
      
      if (silent) {
        await silentLogout();
        window.location.href = '/auth/signin';
      } else {
        await logout();
      }
    } catch (error) {
      console.error('[LogoutMenuItem] Logout failed:', error);
      window.location.href = '/auth/signin';
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoggingOut}
      className={`w-full flex items-center gap-2 px-4 py-2 text-sm text-left hover:bg-gray-100 disabled:opacity-50 ${className}`}
    >
      {isLoggingOut ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4" />
      )}
      <span>
        {isLoggingOut 
          ? 'Signing out...' 
          : isAzureAuthenticated && !silent 
            ? 'Sign Out' 
            : 'Log Out'
        }
      </span>
    </button>
  );
}

/**
 * Emergency Logout Component
 * For use when normal logout fails - clears everything and redirects
 */
export function EmergencyLogout() {
  const handleEmergencyLogout = () => {
    try {
      console.log('[EmergencyLogout] Performing emergency logout...');
      
      // Clear all possible storage
      localStorage.clear();
      sessionStorage.clear();
      
      // Clear cookies
      document.cookie.split(";").forEach((c) => {
        const eqPos = c.indexOf("=");
        const name = eqPos > -1 ? c.substr(0, eqPos) : c;
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
      });
      
      // Force redirect
      window.location.href = '/auth/signin?message=Session cleared';
    } catch (error) {
      console.error('[EmergencyLogout] Emergency logout failed:', error);
      // Last resort: reload the page
      window.location.reload();
    }
  };

  return (
    <Button
      variant="outline"
      onClick={handleEmergencyLogout}
      className="text-red-600 border-red-300 hover:bg-red-50"
    >
      <LogOut className="h-4 w-4 mr-2" />
      Emergency Logout
    </Button>
  );
}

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
  silent?: boolean;
}

export function LogoutButton({
  variant = 'ghost',
  size = 'md',
  showIcon = true,
  showText = true,
  className = '',
  silent = false,
}: LogoutButtonProps) {
  const { logout, silentLogout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      if (silent) {
        console.log('[LogoutButton] Performing silent logout...');
        await silentLogout();
        window.location.href = '/auth/signin';
      } else {
        console.log('[LogoutButton] Performing full logout...');
        await logout();
      }
    } catch (error) {
      console.error('[LogoutButton] Logout failed:', error);
      window.location.href = '/auth/signin';
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getButtonText = () => {
    if (isLoggingOut) {
      return 'Logging out...';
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
      title={silent ? 'Silent logout' : 'Full logout'}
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

interface LogoutMenuItemProps {
  onClick?: () => void;
  silent?: boolean;
  className?: string;
}

export function LogoutMenuItem({ onClick, silent = false, className = '' }: LogoutMenuItemProps) {
  const { logout, silentLogout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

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
      <span>{isLoggingOut ? 'Logging out...' : 'Log Out'}</span>
    </button>
  );
}

export function EmergencyLogout() {
  const handleEmergencyLogout = () => {
    try {
      console.log('[EmergencyLogout] Performing emergency logout...');

      localStorage.clear();
      sessionStorage.clear();

      document.cookie.split(";").forEach((c) => {
        const eqPos = c.indexOf("=");
        const name = eqPos > -1 ? c.substr(0, eqPos) : c;
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
      });

      window.location.href = '/auth/signin?message=Session cleared';
    } catch (error) {
      console.error('[EmergencyLogout] Emergency logout failed:', error);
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

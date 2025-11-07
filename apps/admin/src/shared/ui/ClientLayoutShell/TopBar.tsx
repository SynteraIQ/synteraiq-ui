'use client';

import { NotificationBell } from '@/src/shared/components/Notifications';
import { WorkspaceSwitcher } from '@/src/shared/ui/WorkspaceSwitcher/WorkspaceSwitcher';
import { Sparkles, User, LogOut } from 'lucide-react';
import { useAuth } from '@/src/shared/providers/AuthContext';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@synteraiq/design-system';

export function TopBar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      sessionStorage.setItem('backend_auth_required', 'false');
      await logout();
    } catch (error) {
      console.error('[TopBar] Logout error:', error);
      router.push('/auth/signin?message=Logout failed. Please try again.');
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="bg-background/95 backdrop-blur-md border-b border-border/20 sticky top-0 z-40">
      {/* Minimal single-row header - Account + Branding (center) + User + Actions */}
      <div className="flex items-center pl-2 pr-3 py-1 gap-2">
        {/* Left: Account/Workspace Switcher */}
        <WorkspaceSwitcher />

        {/* Center: SynteraIQ Branding */}
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="h-1.5 w-1.5 text-white" />
            </div>
            <span className="text-[10px] font-semibold text-muted-foreground">SynteraIQ</span>
          </div>
        </div>

        {/* Right: User Profile + Notifications */}
        <div className="flex items-center gap-1">
          {/* User Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-1.5 gap-1"
                disabled={isLoggingOut}
              >
                <div className="w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-2.5 h-2.5 text-primary" />
                </div>
                <span className="text-[10px] font-medium">{user?.first_name || 'User'}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => router.push('/profile')}>
                <User className="mr-2 h-3.5 w-3.5" />
                <span className="text-xs">Profile</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} disabled={isLoggingOut}>
                <LogOut className="mr-2 h-3.5 w-3.5" />
                <span className="text-xs">{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Notifications */}
          <NotificationBell />
        </div>
      </div>
    </header>
  );
} 

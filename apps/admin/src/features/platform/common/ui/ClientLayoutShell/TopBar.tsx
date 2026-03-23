'use client';

import { NotificationBell } from '@/src/features/platform/notifications/ui';
import { WorkspaceSwitcher } from '@/src/features/platform/workspace/ui/WorkspaceSwitcher/WorkspaceSwitcher';
import { useFeatureFlags } from '@/src/features/platform/common/config/feature-flags';
import { Sparkles, User, LogOut, Bell, BookOpen } from 'lucide-react';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useSlug } from '@/src/features/platform/common/providers/SlugContext';
import { env } from '@/src/features/platform/common/config/env';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@synteraiq/design-system';

export function TopBar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const slugContext = useSlug();
  const { showWorkspaceSwitcher } = useFeatureFlags();
  const slug = slugContext?.slug;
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
        {/* Left: Workspace switcher + notifications (avoids overlap with right IQ panel sidebar) */}
        <div className="flex items-center gap-2 shrink-0">
          {showWorkspaceSwitcher && <WorkspaceSwitcher />}
          {env.NOTIFICATION_IN_APP_ENABLED ? <NotificationBell /> : null}
        </div>

        {/* Center: SynteraIQ Branding */}
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="h-1.5 w-1.5 text-white" />
            </div>
            <span className="text-[10px] font-semibold text-muted-foreground">SynteraIQ</span>
          </div>
        </div>

        {/* Right: User Profile */}
        <div className="flex items-center gap-2 shrink-0">
          {/* User Profile Dropdown - More Prominent */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2.5 gap-2 border-border/40 hover:bg-muted/50 hover:border-border transition-colors"
                disabled={isLoggingOut}
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center ring-1 ring-primary/20">
                  <User className="w-3.5 h-3.5 text-primary" />
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-xs font-semibold leading-none">{user?.first_name || 'User'}</span>
                  <span className="text-[9px] text-muted-foreground leading-none mt-0.5">{user?.email?.split('@')[0] || 'user'}</span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-2 py-2 border-b border-border/40 mb-1">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center ring-1 ring-primary/20">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">{user?.first_name} {user?.last_name}</span>
                    <span className="text-xs text-muted-foreground">{user?.email}</span>
                  </div>
                </div>
              </div>
              <DropdownMenuItem onClick={() => router.push('/profile')} className="cursor-pointer">
                <User className="mr-2 h-4 w-4" />
                <span className="text-sm">Profile Settings</span>
              </DropdownMenuItem>
              {slug && (
                <DropdownMenuItem onClick={() => router.push(`/${slug}/settings/notifications`)} className="cursor-pointer">
                  <Bell className="mr-2 h-4 w-4" />
                  <span className="text-sm">Notification Settings</span>
                </DropdownMenuItem>
              )}
              {env.USER_MANUAL_URL && (
                <DropdownMenuItem asChild>
                  <a href={env.USER_MANUAL_URL} target="_blank" rel="noopener noreferrer" className="cursor-pointer">
                    <BookOpen className="mr-2 h-4 w-4" />
                    <span className="text-sm">User manual</span>
                  </a>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} disabled={isLoggingOut} className="cursor-pointer text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                <span className="text-sm">{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
} 

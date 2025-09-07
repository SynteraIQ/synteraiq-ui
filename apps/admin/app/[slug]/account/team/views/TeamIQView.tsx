'use client';

import {
  Button,
  Card,
  Badge,
  IQPanelView,
  HeaderV2
} from '@synteraiq/design-system';
import {
  UserPlus,
  Users,
  Mail,
  BookOpen,
  Activity,
  Settings,
  Calendar,
  MessageCircle
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';

interface TeamIQViewProps {
  userName: string;
  userRole: 'operator' | 'sme' | 'admin';
  accountSlug: string;
}

export const TeamIQView = ({ userName, userRole, accountSlug }: TeamIQViewProps) => {
  const router = useRouter();
  const slugContext = useSlug();

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };

  const quickActions = [
    { 
      id: 'invite-user', 
      label: 'Invite User',
      onClick: () => router.push(buildPath('/account/team/invite'))
    },
    { 
      id: 'view-team', 
      label: 'View Team',
      onClick: () => router.push(buildPath('/account/team/members'))
    },
    { 
      id: 'onboarding', 
      label: 'Onboarding',
      onClick: () => router.push(buildPath('/account/team/onboarding'))
    },
    { 
      id: 'back-account', 
      label: 'Back to AccountIQ',
      onClick: () => router.push(buildPath('/account'))
    }
  ];

  const teamFeatures = [
    {
      id: 'invite',
      title: 'Invite Members',
      description: 'Send invitations to new team members with role assignments.',
      icon: <UserPlus className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/team/invite')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: userRole === 'admin'
    },
    {
      id: 'members',
      title: 'Team Members',
      description: 'View and manage all team members and their roles.',
      icon: <Users className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/team/members')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'pending',
      title: 'Pending Invites',
      description: 'Track sent invitations and their status.',
      icon: <Mail className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/team/pending')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: userRole === 'admin' || userRole === 'sme'
    },
    {
      id: 'onboarding',
      title: 'Onboarding Flow',
      description: 'Configure new member onboarding and training.',
      icon: <BookOpen className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/team/onboarding')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: userRole === 'admin'
    },
    {
      id: 'activity',
      title: 'Team Activity',
      description: 'Monitor team engagement and platform usage.',
      icon: <Activity className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/team/activity')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: userRole === 'admin' || userRole === 'sme'
    },
    {
      id: 'communication',
      title: 'Team Communication',
      description: 'Announcements, notifications, and team messaging.',
      icon: <MessageCircle className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/team/communication')),
      status: 'Coming Soon',
      statusColor: 'bg-yellow-100 text-yellow-800',
      available: false
    }
  ];

  // Filter features based on availability
  const availableFeatures = teamFeatures.filter(feature => feature.available);

  return (
    <IQPanelView
      inputPlaceholder="Ask about team management, invitations, or onboarding..."
      quickActions={quickActions}
      showQuickActions={true}
    >
      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-2">
          <HeaderV2 
            title="TeamIQ"
            subtitle={`Team management for ${accountSlug}`}
            compact={true}
          />
        </div>

        {/* Team Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {availableFeatures.map((feature) => (
            <Card 
              key={feature.id}
              className={`p-4 transition-all duration-200 ${
                feature.status === 'Active'
                  ? 'hover:shadow-md cursor-pointer hover:scale-[1.02] border-border' 
                  : 'opacity-60 cursor-not-allowed border-muted'
              }`}
              onClick={feature.status === 'Active' ? feature.action : undefined}
            >
              {/* Header with Icon and Status */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-1.5">
                  <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                    {feature.icon}
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {feature.title}
                  </h3>
                </div>
                <Badge 
                  variant="outline" 
                  className={`text-xs px-2 py-0.5 ${feature.statusColor} border-0`}
                >
                  {feature.status}
                </Badge>
              </div>

              {/* Description */}
              <p className="text-xs text-muted-foreground leading-relaxed">
                {feature.description}
              </p>

              {/* Action Button */}
              {feature.status === 'Active' && (
                <div className="mt-3">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="h-7 px-3 text-xs w-full justify-start hover:bg-primary/5"
                  >
                    <Users className="w-3 h-3 mr-1.5" />
                    {feature.id === 'invite' ? 'Send Invite' : 'Manage'}
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Team Stats */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Your Role</div>
            <div className="text-xs text-muted-foreground mt-0.5 capitalize">
              {userRole}
            </div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Account</div>
            <div className="text-xs text-muted-foreground mt-0.5">{accountSlug}</div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Team Lead</div>
            <div className="text-xs text-muted-foreground mt-0.5">{userName}</div>
          </Card>
        </div>

        {/* Role-based Notice */}
        {userRole === 'operator' && (
          <Card className="p-3 bg-blue-50 border-blue-200 mt-4">
            <div className="flex items-start space-x-2">
              <Users className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-blue-800 font-medium">Limited Access</p>
                <p className="text-xs text-blue-700 mt-1">
                  As an operator, you can view team members but cannot invite new users or manage team settings. 
                  Contact an admin for additional permissions.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </IQPanelView>
  );
};
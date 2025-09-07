'use client';

import { useRBAC } from '@/src/providers/RBACContext';
import { Card } from '@synteraiq/design-system';
import { Activity, LogIn, UserPlus, Shield, Settings } from 'lucide-react';

// Mock activity data
const mockActivities = [
  { id: 1, type: 'login', description: 'User logged in', timestamp: '2024-12-20T10:30:00Z', icon: LogIn },
  { id: 2, type: 'role_change', description: 'Role updated to Admin', timestamp: '2024-12-19T14:20:00Z', icon: Shield },
  { id: 3, type: 'settings', description: 'Updated profile settings', timestamp: '2024-12-18T09:15:00Z', icon: Settings },
  { id: 4, type: 'created', description: 'Account created', timestamp: '2024-12-01T08:00:00Z', icon: UserPlus },
];

export function UserActivitySidebar() {
  const { selectedUser } = useRBAC();

  if (!selectedUser) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Select a user to view activity
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="h-4 w-4 text-primary" />
        <h3 className="font-medium">Recent Activity</h3>
      </div>

      <div className="space-y-3">
        {mockActivities.map((activity) => {
          const Icon = activity.icon;
          return (
            <Card key={activity.id} className="p-3">
              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-muted rounded">
                  <Icon className="h-3 w-3 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-sm">{activity.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
'use client';

import { Card } from '@synteraiq/design-system';

export function RightSidebar() {
  return (
    <aside className="hidden lg:block w-72 pl-3">
      <div className="sticky top-14 space-y-2">
        {/* Metrics (placeholder) */}
        <Card className="p-3">
          <div className="text-xs font-medium mb-2">Account Metrics</div>
          <div className="space-y-1 text-xs text-muted-foreground">
            <div className="flex justify-between"><span>Total Business Units</span><span>—</span></div>
            <div className="flex justify-between"><span>Total Users</span><span>—</span></div>
            <div className="flex justify-between"><span>Active Roles</span><span>—</span></div>
          </div>
        </Card>
      </div>
    </aside>
  );
}



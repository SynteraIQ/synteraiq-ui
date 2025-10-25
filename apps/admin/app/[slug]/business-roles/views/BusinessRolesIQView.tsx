/**
 * BusinessRolesIQView Component
 * 
 * Linear-style list view for business roles (HOD, CFO, SPG, etc.)
 */

'use client';

import { Building2 } from 'lucide-react';

export const BusinessRolesIQView = () => {
  return (
    <div className="flex flex-col items-center justify-center h-64">
      <Building2 className="h-12 w-12 text-muted-foreground/50 mb-4" />
      <h2 className="text-lg font-semibold mb-2">Business Roles</h2>
      <p className="text-sm text-muted-foreground text-center max-w-md">
        Manage organizational roles like HOD, CFO, SPG for approval workflows.
        <br />
        <span className="text-xs mt-2 block">Coming soon - Full implementation tomorrow!</span>
      </p>
    </div>
  );
};


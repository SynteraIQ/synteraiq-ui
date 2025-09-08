'use client';

import React from 'react';
import { Button } from '@synteraiq/design-system';
import { Mail, LogOut } from 'lucide-react';
import { useAuth } from '@/src/providers/AuthContext';

interface NoRoleViewProps {
  userEmail?: string;
  accountName?: string;
  adminContact?: string;
}

export function NoRoleView({ 
  userEmail, 
  accountName, 
  adminContact = 'admin@company.com' 
}: NoRoleViewProps) {
  const { logout } = useAuth();

  const handleContactAdmin = () => {
    const subject = `Access Request - ${userEmail}`;
    const body = `Hello,

I need access to the ${accountName || 'company'} platform.

Email: ${userEmail}
Account: ${accountName || 'N/A'}

Please assign appropriate roles and permissions.

Thank you!`;

    const mailtoLink = `mailto:${adminContact}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoLink, '_blank');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-xl font-semibold">No Access</h1>
          <p className="text-sm text-muted-foreground">
            Your account needs role assignment to access this platform.
          </p>
        </div>

        <div className="space-y-3">
          <Button onClick={handleContactAdmin} className="w-full">
            <Mail className="h-4 w-4 mr-2" />
            Contact Admin
          </Button>
          
          <Button variant="outline" onClick={logout} className="w-full">
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
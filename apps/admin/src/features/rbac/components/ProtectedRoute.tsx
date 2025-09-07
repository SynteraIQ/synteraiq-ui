// Simple protected route component
// TODO: Implement actual route protection once backend is ready

import React from 'react';

interface ProtectedRouteProps {
  permission?: string | string[];
  requiredModule?: string;
  requiredAction?: string;
  context?: any;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  // For now, always render children (no protection)
  // When backend is ready, check user permissions and redirect if needed
  return <>{children}</>;
}
// Simple permission wrapper component
// TODO: Implement actual permission checking once backend is ready

import React from 'react';

interface WithPermissionProps {
  permission?: string | string[];
  module?: string;
  action?: string;
  context?: any;
  denialMode?: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function WithPermission({ children }: WithPermissionProps) {
  // For now, always render children (no permission checking)
  // When backend is ready, check user permissions here
  return <>{children}</>;
}
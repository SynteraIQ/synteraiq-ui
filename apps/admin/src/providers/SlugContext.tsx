'use client';

import React, { createContext, useContext } from 'react';

interface SlugContextType {
  slug: string;
  getPath: (path: string) => string; // Helper to prepend slug to paths
}

const SlugContext = createContext<SlugContextType | undefined>(undefined);

export function SlugProvider({ 
  children, 
  slug 
}: { 
  children: React.ReactNode; 
  slug: string;
}) {
  // Helper function to build paths with slug
  const getPath = (path: string) => {
    // Special case for root path
    if (path === '/' || path === '') {
      return `/${slug}`;
    }
    // Remove leading slash if present
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;
    return `/${slug}/${cleanPath}`;
  };

  return (
    <SlugContext.Provider value={{ slug, getPath }}>
      {children}
    </SlugContext.Provider>
  );
}

export function useSlug() {
  const context = useContext(SlugContext);
  if (context === undefined) {
    // Return null if not in slug context (for non-slug routes)
    return null;
  }
  return context;
}

// Hook to require slug (throws if not in slug context)
export function useRequiredSlug() {
  const context = useContext(SlugContext);
  if (context === undefined) {
    throw new Error('useRequiredSlug must be used within a SlugProvider');
  }
  return context;
}
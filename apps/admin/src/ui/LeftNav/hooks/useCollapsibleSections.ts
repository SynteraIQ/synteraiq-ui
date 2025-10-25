import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'leftnav-collapsed-sections';

// Default collapsed sections (only less frequently used sections start collapsed)
// AI AUTOMATION and AI PLAYBOOKS are expanded by default
// AI Insights (Core) has no heading and is always visible
const DEFAULT_COLLAPSED_SECTIONS = [
  'ai-integrations',
  'ai-governance',
];

/**
 * Hook to manage collapsible section state with localStorage persistence
 *
 * Sections without headings (like Core) are always expanded and cannot be collapsed.
 * Sections with headings (AUTOMATION, RBAC, etc.) can be collapsed.
 *
 * Default state: All sections with headings are collapsed
 */
export function useCollapsibleSections() {
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(() => {
    // Initialize from localStorage
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          return new Set(JSON.parse(stored));
        }
      } catch (error) {
        console.error('[useCollapsibleSections] Failed to load state:', error);
      }
    }
    // Default: all sections with headings collapsed
    return new Set(DEFAULT_COLLAPSED_SECTIONS);
  });

  // Persist to localStorage whenever state changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(collapsedSections)));
      } catch (error) {
        console.error('[useCollapsibleSections] Failed to save state:', error);
      }
    }
  }, [collapsedSections]);

  /**
   * Toggle a section's collapsed state
   */
  const toggleSection = useCallback((sectionId: string) => {
    setCollapsedSections(prev => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  }, []);

  /**
   * Check if a section is collapsed
   */
  const isCollapsed = useCallback((sectionId: string) => {
    return collapsedSections.has(sectionId);
  }, [collapsedSections]);

  /**
   * Expand all sections
   */
  const expandAll = useCallback(() => {
    setCollapsedSections(new Set());
  }, []);

  /**
   * Collapse all sections
   */
  const collapseAll = useCallback(() => {
    // Get all section IDs that have headings (can be collapsed)
    // This will be called with section IDs from the component
    setCollapsedSections(new Set());
  }, []);

  return {
    isCollapsed,
    toggleSection,
    expandAll,
    collapseAll,
  };
}

import { useState, useEffect, useCallback } from 'react';

const NAV_STATE_KEY = 'leftnav_state';

interface NavState {
  expandedPlaybooks: string[];
}

/**
 * Hook to persist navigation state in localStorage
 * Saves expanded playbooks and restores on mount
 */
export function usePersistedNavState() {
  const [expandedPlaybooks, setExpandedPlaybooks] = useState<Set<string>>(new Set());

  // Load persisted state on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(NAV_STATE_KEY);
      if (stored) {
        const parsed: NavState = JSON.parse(stored);
        if (Array.isArray(parsed.expandedPlaybooks)) {
          setExpandedPlaybooks(new Set(parsed.expandedPlaybooks));
        }
      }
    } catch (error) {
      console.warn('Failed to load navigation state:', error);
    }
  }, []);

  // Save state when it changes
  useEffect(() => {
    try {
      const state: NavState = {
        expandedPlaybooks: Array.from(expandedPlaybooks),
      };
      localStorage.setItem(NAV_STATE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('Failed to save navigation state:', error);
    }
  }, [expandedPlaybooks]);

  /**
   * Toggle a playbook's expanded state
   */
  const togglePlaybook = useCallback((playbookSlug: string) => {
    setExpandedPlaybooks((prev) => {
      const next = new Set(prev);
      if (next.has(playbookSlug)) {
        next.delete(playbookSlug);
      } else {
        next.add(playbookSlug);
      }
      return next;
    });
  }, []);

  /**
   * Expand a playbook (idempotent)
   */
  const expandPlaybook = useCallback((playbookSlug: string) => {
    setExpandedPlaybooks((prev) => new Set([...prev, playbookSlug]));
  }, []);

  /**
   * Collapse a playbook (idempotent)
   */
  const collapsePlaybook = useCallback((playbookSlug: string) => {
    setExpandedPlaybooks((prev) => {
      const next = new Set(prev);
      next.delete(playbookSlug);
      return next;
    });
  }, []);

  /**
   * Check if a playbook is expanded
   */
  const isExpanded = useCallback(
    (playbookSlug: string) => expandedPlaybooks.has(playbookSlug),
    [expandedPlaybooks]
  );

  return {
    expandedPlaybooks,
    togglePlaybook,
    expandPlaybook,
    collapsePlaybook,
    isExpanded,
  };
}


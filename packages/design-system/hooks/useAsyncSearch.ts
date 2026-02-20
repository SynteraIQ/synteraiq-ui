"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface UseAsyncSearchOptions<T> {
  /**
   * Async function that returns options for the provided search query.
   */
  searchFn: (query: string) => Promise<T[]>;
  /**
   * Debounce duration in milliseconds before executing the search.
   * @default 300
   */
  debounceMs?: number;
  /**
   * Minimum number of characters required before triggering the search.
   * @default 0
   */
  minQueryLength?: number;
  /**
   * Cache duration in milliseconds. Cached results within this period are returned immediately.
   * @default 60_000 (1 minute)
   */
  cacheTimeMs?: number;
  /**
   * Initial query value when the hook mounts.
   * @default ""
   */
  initialQuery?: string;
  /**
   * Enable or disable the search entirely.
   * When disabled, the hook will not trigger searches.
   * @default true
   */
  enabled?: boolean;
}

export interface UseAsyncSearchResult<T> {
  /**
   * Current search query.
   */
  query: string;
  /**
   * Update the search query.
   */
  setQuery: (value: string) => void;
  /**
   * Latest search results.
   */
  results: T[];
  /**
   * Indicates if a search request is in flight.
   */
  isLoading: boolean;
  /**
   * Error message (if any) from the last search attempt.
   */
  error: string | null;
  /**
   * Indicates if at least one successful search has been executed.
   */
  hasSearched: boolean;
  /**
   * Manually re-run the current query, bypassing the cache.
   */
  refetch: () => Promise<void>;
}

interface CacheEntry<T> {
  timestamp: number;
  data: T[];
}

/**
 * Hook for executing debounced async searches with caching and cancellation support.
 */
export function useAsyncSearch<T>({
  searchFn,
  debounceMs = 300,
  minQueryLength = 0,
  cacheTimeMs = 60_000,
  initialQuery = "",
  enabled = true,
}: UseAsyncSearchOptions<T>): UseAsyncSearchResult<T> {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const cacheRef = useRef<Map<string, CacheEntry<T>>>(new Map());
  const requestIdRef = useRef(0);
  const latestPromiseRef = useRef<Promise<T[]> | null>(null);

  const normalizedQuery = useMemo(
    () => query.trim(),
    [query]
  );

  const executeSearch = useCallback(
    async (searchTerm: string, { force = false }: { force?: boolean } = {}) => {
      if (!enabled) {
        return;
      }
      if (searchTerm.length < minQueryLength) {
        setResults([]);
        setIsLoading(false);
        setError(null);
        return;
      }

      const cacheKey = searchTerm.toLowerCase();
      const cached = cacheRef.current.get(cacheKey);
      const now = Date.now();

      if (!force && cached && now - cached.timestamp < cacheTimeMs) {
        setResults(cached.data);
        setError(null);
        setHasSearched(true);
        return;
      }

      const requestId = ++requestIdRef.current;
      setIsLoading(true);
      setError(null);

      try {
        const promise = searchFn(searchTerm);
        latestPromiseRef.current = promise;
        const data = await promise;

        // Only update state if this request is the most recent one.
        if (requestId !== requestIdRef.current) {
          return;
        }

        cacheRef.current.set(cacheKey, { data, timestamp: now });
        setResults(data);
        setError(null);
        setHasSearched(true);
      } catch (err) {
        if (requestId !== requestIdRef.current) {
          return;
        }
        const message =
          err instanceof Error ? err.message : "Unexpected search error";
        setError(message);
        setResults([]);
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    [cacheTimeMs, enabled, minQueryLength, searchFn]
  );

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }
    if (normalizedQuery.length < minQueryLength) {
      setResults([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    const handle = setTimeout(() => {
      void executeSearch(normalizedQuery);
    }, debounceMs);

    return () => {
      clearTimeout(handle);
    };
  }, [normalizedQuery, debounceMs, minQueryLength, executeSearch, enabled]);

  const refetch = useCallback(async () => {
    await executeSearch(normalizedQuery, { force: true });
  }, [enabled, executeSearch, normalizedQuery]);

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
    hasSearched,
    refetch,
  };
}


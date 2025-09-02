import { AopUploadHistory } from '@/src/features/aop/model/types';
import { useState, useMemo, useEffect } from 'react';

export function useAopUploadFilters(
  uploads: AopUploadHistory[], 
  onFilterUploads: (filteredUploads: AopUploadHistory[]) => void
) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter uploads based on search query
  const filteredUploads = useMemo(() => {
    if (!searchQuery) return uploads;
    
    return uploads.filter(upload => {
      // Search in filename, uploaded by, and financial year
      const matchesSearch = 
        upload?.fileName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        upload?.uploadedBy?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        upload?.fiscalYear?.includes(searchQuery);

      return matchesSearch;
    });
  }, [uploads, searchQuery]);

  useEffect(() => {
    onFilterUploads(filteredUploads);
  }, [filteredUploads]); // Remove onFilterUploads from deps to prevent infinite loop

  return {
    // Filter states
    searchQuery,
    setSearchQuery,

    // Derived data
    filteredUploads,
  };
}
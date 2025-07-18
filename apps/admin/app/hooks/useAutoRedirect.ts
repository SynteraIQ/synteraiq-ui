import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOrgAssistant } from '../context/OrgAssistantContext';

/**
 * Custom hook to automatically redirect to assistant dashboard when there's only one org, one region, and one assistant
 * @returns {boolean} isCheckingRedirect - Whether the hook is currently checking for redirection
 */
export function useAutoRedirect() {
  const router = useRouter();
  const { organizations, regions, assistants } = useOrgAssistant();
  const [isCheckingRedirect, setIsCheckingRedirect] = useState(true);

  useEffect(() => {
    // Check if there's exactly one organization
    if (organizations.length === 1) {
      const singleOrg = organizations[0];
      
      // Get regions for this organization
      const orgRegions = regions.filter(r => r.orgId === singleOrg.id);
      
      // Check if there's exactly one region
      if (orgRegions.length === 1) {
        const singleRegion = orgRegions[0];
        
        // Get assistants for this region
        const regionAssistants = assistants.filter(a => a.regionId === singleRegion.id);
        
        // Check if there's exactly one assistant
        if (regionAssistants.length === 1) {
          const singleAssistant = regionAssistants[0];
          
          // Redirect to the assistant dashboard
          const redirectUrl = `/dashboard/${singleOrg.id}/regions/${singleRegion.id}/assistants/${singleAssistant.id}`;
          router.replace(redirectUrl);
          return; // Don't set isCheckingRedirect to false as we're redirecting
        }
      }
    }
    
    // If we reach here, no redirect is needed
    setIsCheckingRedirect(false);
  }, [organizations, regions, assistants, router]);

  return { isCheckingRedirect };
} 
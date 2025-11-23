'use client';

import { useEffect } from 'react';
import { useProjectIQ } from '@/src/features/playbooks/capex/providers/ProjectIQContext';
import { ProjectDetailsSidebar } from './ProjectDetailsSidebar';

export function ProjectDetailsTabWrapper() {
  const { handleDetailsTabClick } = useProjectIQ();

  // Call the handler when this component mounts (tab is activated)
  useEffect(() => {
    handleDetailsTabClick();
  }, [handleDetailsTabClick]);

  return <ProjectDetailsSidebar />;
}
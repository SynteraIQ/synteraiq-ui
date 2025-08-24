'use client';

import React, { createContext, useContext, useState } from 'react';
import { useFetchProjects } from '@/src/features/projects/api/useFetchProjects';
import { useFetchAopMetadata } from '@/src/features/aop/api/useFetchAopMetadata';
import { useIqPanel } from '@synteraiq/design-system';
import type { GetProjectItem } from '@/types/projects/get-projects';

// Use the actual API type
type Project = GetProjectItem;

interface ProjectsIQContextType {
  projects: Project[];
  selectedProject: Project | null;
  isLoadingProjects: boolean;
  filterMetadata: any;
  isLoadingMetadata: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filters: {
    status: string;
    department: string;
    projectType: string;
  };
  setFilters: (filters: any) => void;
  handleProjectClick: (project: Project) => void;
  refreshProjects: () => void;
  // Upload related
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  financialYear: string;
  setFinancialYear: (year: string) => void;
  isUploading: boolean;
  uploadProgress: number;
  handleUploadStart: () => void;
  handleUploadComplete: () => void;
  setUploadProgress: (progress: number) => void;
}

const ProjectsIQContext = createContext<ProjectsIQContextType | undefined>(undefined);

interface ProjectsIQProviderProps {
  children: React.ReactNode;
}

export function ProjectsIQProvider({ children }: ProjectsIQProviderProps) {
  const { setActiveSidebarTabById, setIsSidebarOpen } = useIqPanel();
  
  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    department: 'all',
    projectType: 'all'
  });

  // Project state
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  // Upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [financialYear, setFinancialYear] = useState<string>(new Date().getFullYear().toString());
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Fetch projects
  const {
    data: projects = [],
    isLoading: isLoadingProjects,
    refetch: refreshProjects
  } = useFetchProjects({
    status: filters.status !== 'all' ? filters.status : undefined,
    department: filters.department !== 'all' ? filters.department : undefined,
    project_type: filters.projectType !== 'all' ? filters.projectType : undefined,
    search: searchQuery
  });

  // Fetch metadata
  const {
    data: filterMetadata,
    isLoading: isLoadingMetadata
  } = useFetchAopMetadata();

  const handleProjectClick = (project: Project) => {
    setSelectedProject(project);
    setIsSidebarOpen(true);
    setActiveSidebarTabById("details");
  };

  const handleUploadStart = () => {
    setIsUploading(true);
    setUploadProgress(0);
  };

  const handleUploadComplete = () => {
    setIsUploading(false);
    setUploadProgress(100);
    setSelectedFile(null);
    refreshProjects();
  };

  const value: ProjectsIQContextType = {
    projects,
    selectedProject,
    isLoadingProjects,
    filterMetadata,
    isLoadingMetadata,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    handleProjectClick,
    refreshProjects,
    selectedFile,
    setSelectedFile,
    financialYear,
    setFinancialYear,
    isUploading,
    uploadProgress,
    handleUploadStart,
    handleUploadComplete,
    setUploadProgress,
  };

  return (
    <ProjectsIQContext.Provider value={value}>
      {children}
    </ProjectsIQContext.Provider>
  );
}

export function useProjectsIQ() {
  const context = useContext(ProjectsIQContext);
  
  if (context === undefined) {
    throw new Error('useProjectsIQ must be used within a ProjectsIQProvider');
  }
  
  return context;
}
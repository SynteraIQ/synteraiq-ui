'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useFetchProjects } from '@/src/features/projects/api/useFetchProjects';
import { AopProject } from '@/src/features/projects/model/types';
import { useIQContext } from '@/src/hooks/useIQContext';

interface ProjectIQContextType {
    projects: AopProject[];
    filteredProjects: AopProject[];
    paginatedProjects: AopProject[];
    selectedProject: AopProject | null;
    currentPage: number;
    totalPages: number;
    pageSize: number;
    totalCount: number;
    isLoading: boolean;
    handleProjectClick: (project: AopProject) => void;
    handleDetailsTabClick: () => void;
    handlePageChange: (page: number) => void;
    handlePageSizeChange: (pageSize: number) => void;
    setSelectedProject: (project: AopProject | null) => void;
    setFilteredProjects: (projects: AopProject[]) => void;
}

const ProjectIQContext = createContext<ProjectIQContextType | undefined>(undefined);

interface ProjectIQProviderProps {
    children: React.ReactNode;
}

export function ProjectIQProvider({ children }: ProjectIQProviderProps) {
    // Fetch projects with backend pagination
    const { data: projectsResponse, isLoading } = useFetchProjects();
    const projects = projectsResponse?.items ?? [];
    
    // No longer need client-side filtering since backend handles it
    const [filteredProjects, setFilteredProjects] = useState<AopProject[]>(projects);
    
    // Update filtered projects when source projects change
    useEffect(() => {
        setFilteredProjects(projects);
    }, [projects]);

    // Use the reusable IQ context hook
    const iqState = useIQContext(projects, isLoading, {
        defaultSidebarTab: 'details',
        onItemSelect: () => 'details' // Always open details tab for projects
    });
    
    // Handler to update filtered projects
    const handleSetFilteredProjects = useCallback((newFilteredProjects: AopProject[]) => {
        setFilteredProjects(newFilteredProjects);
        // TODO: Trigger new API call with filters
    }, []);

    // Map the generic state to our specific type
    const value: ProjectIQContextType = {
        projects: projects, // All projects from current page
        filteredProjects: projects, // Same as projects since backend filters
        paginatedProjects: projects, // Already paginated from backend
        selectedProject: iqState.selectedItem,
        currentPage: projectsResponse?.page ?? 1,
        totalPages: projectsResponse?.total_pages ?? 1,
        pageSize: projectsResponse?.page_size ?? 5,
        totalCount: projectsResponse?.total ?? 0,
        isLoading: iqState.isLoading,
        handleProjectClick: iqState.handleItemClick,
        handleDetailsTabClick: iqState.handleDetailsTabClick,
        handlePageChange: () => {}, // TODO: Implement backend pagination
        handlePageSizeChange: () => {}, // TODO: Implement backend pagination
        setSelectedProject: iqState.setSelectedItem,
        setFilteredProjects: handleSetFilteredProjects,
    };

    return (
        <ProjectIQContext.Provider value={value}>
            {children}
        </ProjectIQContext.Provider>
    );
}

export function useProjectIQ() {
    const context = useContext(ProjectIQContext);

    if (context === undefined) {
        throw new Error('useProjectIQ must be used within a ProjectIQProvider');
    }

    return context;
}
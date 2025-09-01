'use client';

import React, { createContext, useContext } from 'react';
import { useFetchProjects } from '@/src/features/projects/api/useFetchProjects';
import { AopProject } from '@/src/features/projects/model/types';
import { useIQContext } from '@/src/hooks/useIQContext';

interface ProjectIQContextType {
    projects: AopProject[];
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
}

const ProjectIQContext = createContext<ProjectIQContextType | undefined>(undefined);

interface ProjectIQProviderProps {
    children: React.ReactNode;
}

export function ProjectIQProvider({ children }: ProjectIQProviderProps) {
    // Fetch all projects at once for client-side pagination
    const { data: projectsResponse, isLoading } = useFetchProjects();
    const projects = projectsResponse || [];

    // Use the reusable IQ context hook with pagination
    const iqState = useIQContext(projects, isLoading, {
        defaultSidebarTab: 'details',
        paginationOptions: {
            initialPageSize: 5,
            persistState: true,
            storageKey: 'project-iq-pagination'
        },
        onItemSelect: () => 'details' // Always open details tab for projects
    });

    // Map the generic state to our specific type
    const value: ProjectIQContextType = {
        projects: iqState.items,
        paginatedProjects: iqState.paginatedItems || [],
        selectedProject: iqState.selectedItem,
        currentPage: iqState.currentPage || 1,
        totalPages: iqState.totalPages || 1,
        pageSize: iqState.pageSize || 5,
        totalCount: iqState.totalCount || 0,
        isLoading: iqState.isLoading,
        handleProjectClick: iqState.handleItemClick,
        handleDetailsTabClick: iqState.handleDetailsTabClick,
        handlePageChange: iqState.handlePageChange || (() => {}),
        handlePageSizeChange: iqState.handlePageSizeChange || (() => {}),
        setSelectedProject: iqState.setSelectedItem,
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
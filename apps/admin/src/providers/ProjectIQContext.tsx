'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useFetchProjects } from '@/src/features/projects/api/useFetchProjects';
import { useIqPanel } from '@synteraiq/design-system';
import { AopProject } from '@/src/features/projects/model/types';


interface ProjectIQContextType {
    projects: AopProject[];
    filteredProjects: AopProject[];
    selectedProject: AopProject | null;
    handleProjectClick: (project: AopProject) => void;
    handleDetailsTabClick: () => void;
    setFilteredProjects: (projects: AopProject[]) => void;
}

const ProjectIQContext = createContext<ProjectIQContextType | undefined>(undefined);

interface ProjectIQProviderProps {
    children: React.ReactNode;
}

export function ProjectIQProvider({ children }: ProjectIQProviderProps) {
    const { setActiveSidebarTabById } = useIqPanel();
    const { data: projectsResponse } = useFetchProjects();
    const [selectedProject, setSelectedProject] = useState<AopProject | null>(null);
    const [filteredProjects, setFilteredProjects] = useState<AopProject[]>([]);

    const projects = projectsResponse || [];

    const handleProjectClick = (project: AopProject) => {
        setSelectedProject(project);
        setActiveSidebarTabById("details");
    };

    const handleDetailsTabClick = () => {
        // If no project is selected and there are projects available, select the first one
        if (!selectedProject && projects.length > 0) {
            setSelectedProject(projects[0]);
        }
    };

    // Initialize filteredProjects with all projects when data loads
    useEffect(() => {
        setFilteredProjects(projects);
    }, [projects]);

    const value: ProjectIQContextType = {
        projects,
        filteredProjects,
        selectedProject,
        handleProjectClick,
        handleDetailsTabClick,
        setFilteredProjects,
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
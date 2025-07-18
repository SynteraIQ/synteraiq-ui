export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'in_progress' | 'completed';
  budget: number;
  spent: number;
  department: string;
  owner: string;
  createdDate: string;
  lastUpdated: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  teamSize: number;
  tags?: string[];
  attachments?: string[];
  comments?: ProjectComment[];
}

export interface ProjectComment {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  type: 'comment' | 'approval' | 'rejection';
}

export interface ProjectFilters {
  search?: string;
  status?: string;
  priority?: string;
  department?: string;
  owner?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface ProjectStats {
  totalProjects: number;
  totalBudget: number;
  totalSpent: number;
  activeProjects: number;
  completedProjects: number;
  pendingApproval: number;
  teamMembers: number;
}

export class ProjectService {
  private static instance: ProjectService;
  private projects: Project[] = [];

  private constructor() {
    // Initialize with mock data
    this.projects = [
      {
        id: '1',
        name: 'Data Center Expansion',
        description: 'Expansion of primary data center infrastructure to support 50% growth',
        status: 'approved',
        budget: 2500000,
        spent: 1800000,
        department: 'IT Infrastructure',
        owner: 'John Smith',
        createdDate: '2024-01-15',
        lastUpdated: '2024-03-20',
        priority: 'high',
        teamSize: 8
      },
      {
        id: '2',
        name: 'Cloud Migration Phase 2',
        description: 'Migration of legacy applications to cloud platform',
        status: 'in_progress',
        budget: 1200000,
        spent: 850000,
        department: 'Software Engineering',
        owner: 'Sarah Johnson',
        createdDate: '2024-02-01',
        lastUpdated: '2024-03-18',
        priority: 'medium',
        teamSize: 12
      },
      {
        id: '3',
        name: 'Security System Upgrade',
        description: 'Implementation of next-generation security infrastructure',
        status: 'pending',
        budget: 800000,
        spent: 0,
        department: 'Security',
        owner: 'Mike Chen',
        createdDate: '2024-03-10',
        lastUpdated: '2024-03-15',
        priority: 'critical',
        teamSize: 5
      },
      {
        id: '4',
        name: 'Office Renovation',
        description: 'Modernization of office spaces and meeting rooms',
        status: 'draft',
        budget: 500000,
        spent: 0,
        department: 'Facilities',
        owner: 'Lisa Wang',
        createdDate: '2024-03-01',
        lastUpdated: '2024-03-05',
        priority: 'low',
        teamSize: 3
      },
      {
        id: '5',
        name: 'AI Platform Development',
        description: 'Development of internal AI platform for process automation',
        status: 'completed',
        budget: 3000000,
        spent: 2950000,
        department: 'AI/ML',
        owner: 'David Kim',
        createdDate: '2023-11-01',
        lastUpdated: '2024-02-28',
        priority: 'high',
        teamSize: 15
      }
    ];
  }

  public static getInstance(): ProjectService {
    if (!ProjectService.instance) {
      ProjectService.instance = new ProjectService();
    }
    return ProjectService.instance;
  }

  /**
   * Get all projects with optional filtering
   */
  async getProjects(filters?: ProjectFilters): Promise<Project[]> {
    let filteredProjects = [...this.projects];

    if (filters) {
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        filteredProjects = filteredProjects.filter(project =>
          project.name.toLowerCase().includes(searchTerm) ||
          project.description.toLowerCase().includes(searchTerm) ||
          project.owner.toLowerCase().includes(searchTerm) ||
          project.department.toLowerCase().includes(searchTerm)
        );
      }

      if (filters.status && filters.status !== 'all') {
        filteredProjects = filteredProjects.filter(project => project.status === filters.status);
      }

      if (filters.priority && filters.priority !== 'all') {
        filteredProjects = filteredProjects.filter(project => project.priority === filters.priority);
      }

      if (filters.department && filters.department !== 'all') {
        filteredProjects = filteredProjects.filter(project => project.department === filters.department);
      }

      if (filters.owner) {
        filteredProjects = filteredProjects.filter(project => project.owner === filters.owner);
      }

      if (filters.dateRange) {
        filteredProjects = filteredProjects.filter(project => {
          const projectDate = new Date(project.createdDate);
          const startDate = new Date(filters.dateRange!.start);
          const endDate = new Date(filters.dateRange!.end);
          return projectDate >= startDate && projectDate <= endDate;
        });
      }
    }

    return filteredProjects;
  }

  /**
   * Get a single project by ID
   */
  async getProject(id: string): Promise<Project | null> {
    return this.projects.find(project => project.id === id) || null;
  }

  /**
   * Create a new project
   */
  async createProject(projectData: Omit<Project, 'id' | 'createdDate' | 'lastUpdated'>): Promise<Project> {
    const newProject: Project = {
      ...projectData,
      id: `project_${Date.now()}`,
      createdDate: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    };

    this.projects.push(newProject);
    return newProject;
  }

  /**
   * Update an existing project
   */
  async updateProject(id: string, updates: Partial<Project>): Promise<Project | null> {
    const projectIndex = this.projects.findIndex(project => project.id === id);
    
    if (projectIndex === -1) {
      return null;
    }

    this.projects[projectIndex] = {
      ...this.projects[projectIndex],
      ...updates,
      lastUpdated: new Date().toISOString(),
    };

    return this.projects[projectIndex];
  }

  /**
   * Delete a project
   */
  async deleteProject(id: string): Promise<boolean> {
    const projectIndex = this.projects.findIndex(project => project.id === id);
    
    if (projectIndex === -1) {
      return false;
    }

    this.projects.splice(projectIndex, 1);
    return true;
  }

  /**
   * Get project statistics
   */
  async getProjectStats(): Promise<ProjectStats> {
    const totalProjects = this.projects.length;
    const totalBudget = this.projects.reduce((sum, project) => sum + project.budget, 0);
    const totalSpent = this.projects.reduce((sum, project) => sum + project.spent, 0);
    const activeProjects = this.projects.filter(project => project.status === 'in_progress').length;
    const completedProjects = this.projects.filter(project => project.status === 'completed').length;
    const pendingApproval = this.projects.filter(project => project.status === 'pending').length;
    const teamMembers = this.projects.reduce((sum, project) => sum + project.teamSize, 0);

    return {
      totalProjects,
      totalBudget,
      totalSpent,
      activeProjects,
      completedProjects,
      pendingApproval,
      teamMembers,
    };
  }

  /**
   * Get unique departments
   */
  async getDepartments(): Promise<string[]> {
    const departments = [...new Set(this.projects.map(project => project.department))];
    return departments.sort();
  }

  /**
   * Get unique owners
   */
  async getOwners(): Promise<string[]> {
    const owners = [...new Set(this.projects.map(project => project.owner))];
    return owners.sort();
  }

  /**
   * Get projects by status
   */
  async getProjectsByStatus(status: Project['status']): Promise<Project[]> {
    return this.projects.filter(project => project.status === status);
  }

  /**
   * Get projects by priority
   */
  async getProjectsByPriority(priority: Project['priority']): Promise<Project[]> {
    return this.projects.filter(project => project.priority === priority);
  }

  /**
   * Get budget utilization for a project
   */
  getBudgetUtilization(project: Project): number {
    return (project.spent / project.budget) * 100;
  }

  /**
   * Get budget utilization color based on percentage
   */
  getBudgetUtilizationColor(utilization: number): string {
    if (utilization >= 90) return 'text-red-600';
    if (utilization >= 75) return 'text-orange-600';
    if (utilization >= 50) return 'text-yellow-600';
    return 'text-green-600';
  }

  /**
   * Format currency
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }
}

// Export singleton instance
export const projectService = ProjectService.getInstance(); 
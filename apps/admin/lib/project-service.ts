import { env } from '../config/env';
import { getTestAuthToken, clearAuthToken } from './auth-helper';

const API_BASE_URL = env.API_URL;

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

export interface PaginationParams {
  page: number;
  page_size: number;
  search?: string;
  sort_by?: string;
  sort_order?: string;
}

export interface PaginationResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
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

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

// Backend response interface for AOP projects
export interface BackendProjectResponse {
  id: string;
  project_name: string;
  department: string;
  budget_amount: number;
  description: string | null;
  project_type: string | null;
  fiscal_year: number | null;
  priority: string | null;
  is_active: boolean;
  excel_row_number: number | null;
  excel_sheet_name: string | null;
  import_batch_id: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export class ProjectService {
  private static instance: ProjectService;
  private projects: Project[] = [];
  // Configuration
  private useMockData = false; // Set to false to use real API
  private apiUrl = env.API_URL;

  private constructor() {
    // Ensure API mode is disabled for mock data
    if (typeof window !== 'undefined') {
      localStorage.setItem('api_mode', 'false');
    }
    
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
   * Get authentication token
   */
  private async getAuthToken(): Promise<string | null> {
    return await getTestAuthToken();
  }

  /**
   * Make API request with error handling
   */
  private async makeApiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    let retryCount = 0;
    const maxRetries = 2;

    while (retryCount <= maxRetries) {
      try {
        console.log(`🌐 Making API request to: ${endpoint} (attempt ${retryCount + 1})`);
        const token = await this.getAuthToken();
        
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          ...(options.headers as Record<string, string>),
        };

        // Add authorization header if token exists
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
          console.log('✅ Added Authorization header');
        } else {
          console.log('⚠️ No token available for request');
        }

        console.log(`�� Request URL: ${API_BASE_URL}${endpoint}`);
        
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          ...options,
          headers,
          redirect: 'follow', // Follow redirects automatically
        });

        console.log(`📊 Response status: ${response.status} ${response.statusText}`);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          
          // Handle authentication errors specifically
          if (response.status === 401) {
            console.error('🔒 Authentication failed - clearing token');
            clearAuthToken();
            
            // If this is not the last retry, try to get a new token
            if (retryCount < maxRetries) {
              console.log('🔄 Retrying with new token...');
              retryCount++;
              continue; // Retry the request
            } else {
              throw new Error('Authentication failed after retries. Please refresh the page.');
            }
          }
          
          throw new Error(errorData.detail || errorData.message || `API request failed: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('✅ API request successful');
        return data;
      } catch (error) {
        console.error(`❌ API request failed for ${endpoint} (attempt ${retryCount + 1}):`, error);
        
        // If this is the last retry, throw the error
        if (retryCount >= maxRetries) {
          throw error;
        }
        
        retryCount++;
        console.log(`🔄 Retrying request (${retryCount}/${maxRetries})...`);
      }
    }
    
    throw new Error('Max retries exceeded');
  }

  /**
   * Get projects with optional filtering (legacy method for backward compatibility)
   */
  async getProjects(filters?: ProjectFilters): Promise<Project[]> {
    if (this.useMockData) {
      // Use mock data with filtering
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

        if (filters.owner && filters.owner !== 'all') {
          filteredProjects = filteredProjects.filter(project => project.owner === filters.owner);
        }
      }

      return filteredProjects;
    }

    try {
      // Use real API with pagination (get all projects)
      const response = await this.getProjectsPaginated({
        page: 1,
        page_size: 1000, // Get all projects for backward compatibility
        search: filters?.search,
        sort_by: 'created_at',
        sort_order: 'desc'
      });
      
      return response.items;
    } catch (error) {
      console.error('Error fetching projects:', error);
      throw new Error('Failed to fetch projects');
    }
  }

  /**
   * Get projects with pagination using the new backend API
   */
  async getProjectsPaginated(params: PaginationParams): Promise<PaginationResponse<Project>> {
    console.log(`🔍 getProjectsPaginated called with useMockData: ${this.useMockData}`);
    
    if (this.useMockData) {
      console.log('📋 Using mock data for pagination');
      // Simulate paginated response with mock data
      let filteredProjects = [...this.projects];

      // Apply search filter
      if (params.search) {
        const searchTerm = params.search.toLowerCase();
        filteredProjects = filteredProjects.filter(project =>
          project.name.toLowerCase().includes(searchTerm) ||
          project.description.toLowerCase().includes(searchTerm) ||
          project.owner.toLowerCase().includes(searchTerm) ||
          project.department.toLowerCase().includes(searchTerm)
        );
      }

      // Apply sorting
      if (params.sort_by) {
        filteredProjects.sort((a, b) => {
          let aValue: any, bValue: any;
          
          switch (params.sort_by) {
            case 'name':
              aValue = a.name;
              bValue = b.name;
              break;
            case 'budget':
              aValue = a.budget;
              bValue = b.budget;
              break;
            case 'created_at':
              aValue = new Date(a.createdDate);
              bValue = new Date(b.createdDate);
              break;
            case 'status':
              aValue = a.status;
              bValue = b.status;
              break;
            case 'priority':
              aValue = a.priority;
              bValue = b.priority;
              break;
            default:
              aValue = a.name;
              bValue = b.name;
          }

          if (params.sort_order === 'desc') {
            return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
          } else {
            return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
          }
        });
      }

      // Apply pagination
      const total = filteredProjects.length;
      const startIndex = (params.page - 1) * params.page_size;
      const endIndex = startIndex + params.page_size;
      const items = filteredProjects.slice(startIndex, endIndex);

      return {
        items,
        total,
        page: params.page,
        page_size: params.page_size,
        total_pages: Math.ceil(total / params.page_size),
        has_next: params.page < Math.ceil(total / params.page_size),
        has_prev: params.page > 1
      };
    }

    try {
      // Build query parameters
      const queryParams = new URLSearchParams({
        page: params.page.toString(),
        page_size: params.page_size.toString(),
        ...(params.search && { search: params.search }),
        ...(params.sort_by && { sort_by: params.sort_by }),
        ...(params.sort_order && { sort_order: params.sort_order })
      });

      const response = await this.makeApiRequest<PaginationResponse<BackendProjectResponse>>(
        `/capex/aop/projects?${queryParams}`
      );

      // Transform backend response to match frontend interface
      const transformedItems = response.items.map(item => ({
        id: item.id,
        name: item.project_name,
        description: item.description || '',
        status: 'approved' as Project['status'], // Assuming all imported projects are approved for now
        budget: item.budget_amount,
        spent: 0, // Backend doesn't provide spent amount yet
        department: item.department,
        owner: 'Unknown', // Backend doesn't provide owner yet
        createdDate: item.created_at || '',
        lastUpdated: item.updated_at || '',
        priority: item.priority as Project['priority'], // Default priority
        teamSize: 1 // Default team size
      }));

      return {
        items: transformedItems,
        total: response.total,
        page: response.page,
        page_size: response.page_size,
        total_pages: response.total_pages,
        has_next: response.has_next,
        has_prev: response.has_prev
      };
    } catch (error) {
      console.error('Error fetching paginated projects:', error);
      throw new Error('Failed to fetch projects');
    }
  }

  /**
   * Get a single project by ID
   */
  async getProject(id: string): Promise<Project | null> {
    if (this.useMockData) {
      return this.projects.find(project => project.id === id) || null;
    }

    try {
      const response = await this.makeApiRequest<ApiResponse<Project>>(`/capex/aop/projects/${id}`);
      return response.data || null;
    } catch (error) {
      console.error('Failed to fetch project from API, falling back to mock data:', error);
      return this.projects.find(project => project.id === id) || null;
    }
  }

  /**
   * Create a new project
   */
  async createProject(projectData: Omit<Project, 'id' | 'createdDate' | 'lastUpdated'>): Promise<Project> {
    if (this.useMockData) {
      const newProject: Project = {
        ...projectData,
        id: `project_${Date.now()}`,
        createdDate: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
      };

      this.projects.push(newProject);
      return newProject;
    }

    try {
      const response = await this.makeApiRequest<ApiResponse<Project>>('/capex/aop/projects', {
        method: 'POST',
        body: JSON.stringify(projectData),
      });
      
      return response.data;
    } catch (error) {
      console.error('Failed to create project via API, falling back to mock data:', error);
      // Fallback to mock data creation
      return this.createProject(projectData);
    }
  }

  /**
   * Update an existing project
   */
  async updateProject(id: string, updates: Partial<Project>): Promise<Project | null> {
    if (this.useMockData) {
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

    try {
      const response = await this.makeApiRequest<ApiResponse<Project>>(`/capex/aop/projects/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      
      return response.data;
    } catch (error) {
      console.error('Failed to update project via API, falling back to mock data:', error);
      // Fallback to mock data update
      return this.updateProject(id, updates);
    }
  }

  /**
   * Delete a project
   */
  async deleteProject(id: string): Promise<boolean> {
    if (this.useMockData) {
      const projectIndex = this.projects.findIndex(project => project.id === id);
      
      if (projectIndex === -1) {
        return false;
      }

      this.projects.splice(projectIndex, 1);
      return true;
    }

    try {
      await this.makeApiRequest(`/capex/aop/projects/${id}`, {
        method: 'DELETE',
      });
      
      return true;
    } catch (error) {
      console.error('Failed to delete project via API, falling back to mock data:', error);
      // Fallback to mock data deletion
      return this.deleteProject(id);
    }
  }

  /**
   * Get project statistics
   */
  async getProjectStats(): Promise<ProjectStats> {
    console.log(`📊 getProjectStats called with useMockData: ${this.useMockData}`);
    
    if (this.useMockData) {
      console.log('📋 Using mock data for stats');
      const projects = this.projects;
      const totalBudget = projects.reduce((sum: number, p: Project) => sum + p.budget, 0);
      const totalSpent = projects.reduce((sum: number, p: Project) => sum + p.spent, 0);
      const activeProjects = projects.filter((p: Project) => p.status === 'in_progress').length;
      const completedProjects = projects.filter((p: Project) => p.status === 'completed').length;
      const pendingApproval = projects.filter((p: Project) => p.status === 'pending').length;
      const teamMembers = projects.reduce((sum: number, p: Project) => sum + p.teamSize, 0);

      return {
        totalProjects: projects.length,
        totalBudget,
        totalSpent,
        activeProjects,
        completedProjects,
        pendingApproval,
        teamMembers
      };
    }

    // Use real API
    try {
      const response = await this.makeApiRequest<{ success: boolean; stats: any }>('/capex/aop/stats');
      
      if (response.success && response.stats) {
        // Transform real backend stats format to match our ProjectStats interface
        const stats = response.stats;
        return {
          totalProjects: stats.total_projects || 0,
          totalBudget: stats.total_budget || 0,
          totalSpent: 0, // Real backend doesn't have spent field yet
          activeProjects: stats.active_projects || 0,
          completedProjects: 0, // Real backend doesn't have completed field yet
          pendingApproval: 0, // Real backend doesn't have pending field yet
          teamMembers: 0 // Real backend doesn't have team members field yet
        };
      }
      
      // Fallback to calculated stats from projects
      const projects = await this.getProjects();
      const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
      const totalSpent = projects.reduce((sum, p) => sum + p.spent, 0);
      const activeProjects = projects.filter(p => p.status === 'in_progress').length;
      const completedProjects = projects.filter(p => p.status === 'completed').length;
      const pendingApproval = projects.filter(p => p.status === 'pending').length;
      const teamMembers = projects.reduce((sum, p) => sum + p.teamSize, 0);

      return {
        totalProjects: projects.length,
        totalBudget,
        totalSpent,
        activeProjects,
        completedProjects,
        pendingApproval,
        teamMembers
      };
    } catch (error) {
      console.error('Failed to fetch project stats from API, falling back to mock data:', error);
      // Don't recursively call getProjectStats to avoid infinite loop
      // Return default stats
      return {
        totalProjects: 0,
        totalBudget: 0,
        totalSpent: 0,
        activeProjects: 0,
        completedProjects: 0,
        pendingApproval: 0,
        teamMembers: 0
      };
    }
  }

  /**
   * Get unique departments
   */
  async getDepartments(): Promise<string[]> {
    if (this.useMockData) {
      const departments = [...new Set(this.projects.map(project => project.department))];
      return departments.sort();
    }

    try {
      const response = await this.makeApiRequest<ApiResponse<string[]>>('/capex/aop/projects/departments');
      return response.data || [];
    } catch (error) {
      console.error('Failed to fetch departments from API, falling back to mock data:', error);
      const departments = [...new Set(this.projects.map(project => project.department))];
      return departments.sort();
    }
  }

  /**
   * Get unique owners
   */
  async getOwners(): Promise<string[]> {
    if (this.useMockData) {
      const owners = [...new Set(this.projects.map(project => project.owner))];
      return owners.sort();
    }

    try {
      const response = await this.makeApiRequest<ApiResponse<string[]>>('/capex/aop/projects/owners');
      return response.data || [];
    } catch (error) {
      console.error('Failed to fetch owners from API, falling back to mock data:', error);
      const owners = [...new Set(this.projects.map(project => project.owner))];
      return owners.sort();
    }
  }

  /**
   * Get projects by status
   */
  async getProjectsByStatus(status: Project['status']): Promise<Project[]> {
    return this.getProjects({ status });
  }

  /**
   * Get projects by priority
   */
  async getProjectsByPriority(priority: Project['priority']): Promise<Project[]> {
    return this.getProjects({ priority });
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

  /**
   * Enable/disable API mode
   */
  setApiMode(enabled: boolean): void {
    this.useMockData = !enabled;
  }

  /**
   * Check if API mode is enabled
   */
  isApiModeEnabled(): boolean {
    return !this.useMockData;
  }
}

// Export singleton instance
export const projectService = ProjectService.getInstance(); 
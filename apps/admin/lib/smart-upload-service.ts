/**
 * Smart Upload Service
 * 
 * This service provides intelligent AOP file upload processing with multi-agent
 * data processing, validation, enrichment, and analysis.
 */

import { env } from '../config/env';

export interface SmartUploadResult {
  success: boolean;
  session_id: string;
  file_upload_id?: string;
  projects_created: number;
  quality_score: number;
  processing_time: number;
  insights: {
    data_quality: {
      overall_score: number;
      processing_steps: number;
      total_processing_time: number;
    };
    data_summary: Record<string, any>;
    quality_issues: string[];
    recommendations: string[];
  };
  recommendations: string[];
  processing_details: {
    steps_completed: number;
    overall_success: boolean;
    agent_results: Array<{
      agent: string;
      success: boolean;
      processing_time: number;
      insights: Record<string, any>;
      errors: string[];
      warnings: string[];
    }>;
  };
  message?: string;
  error?: string;
}

export interface UploadPreviewResult {
  success: boolean;
  session_id: string;
  quality_score: number;
  processing_time: number;
  preview_data: Array<{
    project_name: string;
    department: string;
    budget_amount: number;
    fiscal_year: number;
    project_category: string;
    risk_level: string;
    priority_score: number;
  }>;
  total_rows: number;
  insights: Record<string, any>;
  recommendations: string[];
  validation_errors: string[];
}

export interface UploadHistoryItem {
  id: string;
  filename: string;
  uploaded_at: string;
  status: string;
  file_size: number;
  quality_score: number;
  session_id: string;
  processing_time: number;
}

export interface UploadDetails {
  id: string;
  filename: string;
  uploaded_at: string;
  status: string;
  file_size: number;
  uploaded_by: string;
  processing_results: Record<string, any>;
  agent_insights: Array<Record<string, any>>;
  quality_score: number;
  session_id: string;
}

class SmartUploadService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = `${env.API_URL}/smart-upload`;
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getAuthToken();
    
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  private getAuthToken(): string {
    // Get token from localStorage or auth context
    return localStorage.getItem('auth_token') || '';
  }

  /**
   * Upload AOP file with intelligent multi-agent processing
   */
  async uploadAOPFile(
    file: File,
    description?: string
  ): Promise<SmartUploadResult> {
    // Use real API data
    const apiMode = true; // localStorage.getItem('api_mode') === 'true';
    
    if (!apiMode) {
      // Return mock data when API mode is disabled
      return this.getMockUploadResult(file);
    }

    const formData = new FormData();
    formData.append('file', file);
    
    if (description) {
      formData.append('description', description);
    }

    return this.makeRequest<SmartUploadResult>('/aop', {
      method: 'POST',
      body: formData,
    });
  }

  /**
   * Validate and preview AOP file without creating projects
   */
  async validateAndPreview(file: File): Promise<UploadPreviewResult> {
    const formData = new FormData();
    formData.append('file', file);

    return this.makeRequest<UploadPreviewResult>('/validate-preview', {
      method: 'POST',
      body: formData,
    });
  }

  /**
   * Get upload history with processing insights
   */
  async getUploadHistory(limit: number = 10): Promise<{
    success: boolean;
    history: UploadHistoryItem[];
    total_count: number;
  }> {
    // Use real API data
    const apiMode = true; // localStorage.getItem('api_mode') === 'true';
    
    if (!apiMode) {
      // Return mock data when API mode is disabled
      return {
        success: true,
        history: [
          {
            id: '1',
            filename: 'sample_aop_2024.xlsx',
            uploaded_at: '2024-03-15T10:30:00Z',
            status: 'completed',
            file_size: 1024000,
            quality_score: 95,
            session_id: 'session_123',
            processing_time: 45
          },
          {
            id: '2',
            filename: 'q1_projects.xlsx',
            uploaded_at: '2024-03-10T14:20:00Z',
            status: 'completed',
            file_size: 2048000,
            quality_score: 88,
            session_id: 'session_456',
            processing_time: 62
          }
        ].slice(0, limit),
        total_count: 2
      };
    }

    return this.makeRequest(`/history?limit=${limit}`);
  }

  /**
   * Get detailed information about a specific upload
   */
  async getUploadDetails(uploadId: string): Promise<{
    success: boolean;
    upload_details: UploadDetails;
  }> {
    return this.makeRequest(`/details/${uploadId}`);
  }

  /**
   * Get the last upload result for display
   */
  async getLastUploadResult(): Promise<SmartUploadResult | null> {
    try {
      // Use real API data
      const apiMode = true; // localStorage.getItem('api_mode') === 'true';
      
      if (!apiMode) {
        // Return mock data when API mode is disabled
        return this.getMockUploadResult(new File([], 'mock.xlsx'));
      }

      // Get the most recent upload from history
      const history = await this.getUploadHistory(1);
      if (history.history && history.history.length > 0) {
        const lastUpload = history.history[0];
        
        try {
          const details = await this.getUploadDetails(lastUpload.id);
          
          if (details.success && details.upload_details) {
            // Transform upload details to SmartUploadResult format
            const processingResults = details.upload_details.processing_results || {};
            const agentInsights = details.upload_details.agent_insights || [];
            
            return {
              success: true,
              session_id: details.upload_details.session_id || `session_${Date.now()}`,
              file_upload_id: details.upload_details.id,
              projects_created: processingResults.projects_created || 0,
              quality_score: details.upload_details.quality_score || 0.0,
              processing_time: processingResults.total_processing_time || 0.0,
              insights: {
                data_quality: {
                  overall_score: details.upload_details.quality_score || 0.0,
                  processing_steps: agentInsights.length,
                  total_processing_time: processingResults.total_processing_time || 0.0
                },
                data_summary: processingResults.data_summary || {},
                quality_issues: processingResults.quality_issues || [],
                recommendations: processingResults.recommendations || []
              },
              recommendations: processingResults.recommendations || [],
              processing_details: {
                steps_completed: agentInsights.length,
                overall_success: processingResults.success || false,
                agent_results: agentInsights.map((insight: any) => ({
                  agent: insight.agent || 'unknown',
                  success: insight.success || false,
                  processing_time: insight.processing_time || 0.0,
                  insights: insight.insights || {},
                  errors: insight.errors || [],
                  warnings: insight.warnings || []
                }))
              },
              message: 'Last upload result retrieved successfully'
            };
          }
        } catch (detailError) {
          console.warn('Failed to get upload details, using basic history data:', detailError);
          
          // Fallback: use basic history data if details fail
          return {
            success: true,
            session_id: lastUpload.session_id || `session_${Date.now()}`,
            file_upload_id: lastUpload.id,
            projects_created: 0, // Default value since not available in history
            quality_score: lastUpload.quality_score || 0.0,
            processing_time: lastUpload.processing_time || 0.0,
            insights: {
              data_quality: {
                overall_score: lastUpload.quality_score || 0.0,
                processing_steps: 1,
                total_processing_time: lastUpload.processing_time || 0.0
              },
              data_summary: {},
              quality_issues: [],
              recommendations: []
            },
            recommendations: [],
            processing_details: {
              steps_completed: 1,
              overall_success: true,
              agent_results: [{
                agent: 'upload_processor',
                success: true,
                processing_time: lastUpload.processing_time || 0.0,
                insights: {
                  'status': 'Upload completed successfully',
                  'filename': lastUpload.filename,
                  'file_size': this.formatFileSize(lastUpload.file_size)
                },
                errors: [],
                warnings: []
              }]
            },
            message: 'Upload completed successfully'
          };
        }
      }
      
      // No upload history found
      console.log('No upload history found');
      return null;
    } catch (error) {
      console.error('Failed to get last upload result:', error);
      return null;
    }
  }

  /**
   * Get real-time processing status for a specific session
   */
  async getProcessingStatus(sessionId: string): Promise<{
    success: boolean;
    session_id: string;
    status: 'processing' | 'completed' | 'failed';
    progress: number;
    message: string;
  }> {
    return this.makeRequest(`/status/${sessionId}`);
  }

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Format quality score as percentage
   */
  formatQualityScore(score: number): string {
    return `${Math.round(score * 100)}%`;
  }

  /**
   * Get quality score color based on value
   */
  getQualityScoreColor(score: number): string {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  }

  /**
   * Get risk level color
   */
  getRiskLevelColor(riskLevel: string): string {
    switch (riskLevel.toLowerCase()) {
      case 'high':
        return 'text-red-600 bg-red-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'low':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  }

  /**
   * Get project category color
   */
  getProjectCategoryColor(category: string): string {
    const colors = {
      'Small Technology': 'bg-blue-50 text-blue-700',
      'Medium Technology': 'bg-blue-100 text-blue-800',
      'Large Technology': 'bg-blue-200 text-blue-900',
      'Small Finance': 'bg-green-50 text-green-700',
      'Medium Finance': 'bg-green-100 text-green-800',
      'Large Finance': 'bg-green-200 text-green-900',
      'Small Operations': 'bg-purple-50 text-purple-700',
      'Medium Operations': 'bg-purple-100 text-purple-800',
      'Large Operations': 'bg-purple-200 text-purple-900',
      'Small Human Resources': 'bg-pink-50 text-pink-700',
      'Medium Human Resources': 'bg-pink-100 text-pink-800',
      'Large Human Resources': 'bg-pink-200 text-pink-900',
    };
    
    return colors[category as keyof typeof colors] || 'bg-gray-50 text-gray-700';
  }

  /**
   * Format budget amount for display
   */
  formatBudget(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  /**
   * Get processing step status icon
   */
  getProcessingStepIcon(agent: string): string {
    const icons = {
      'data_processor': '🔧',
      'validator': '✅',
      'enricher': '✨',
    };
    
    return icons[agent as keyof typeof icons] || '⚙️';
  }

  /**
   * Get processing step name for display
   */
  getProcessingStepName(agent: string): string {
    const names = {
      'data_processor': 'Data Processing',
      'validator': 'Validation',
      'enricher': 'Data Enrichment',
    };
    
    return names[agent as keyof typeof names] || agent;
  }

  /**
   * Get mock upload result for when API mode is disabled
   */
  private getMockUploadResult(file: File): SmartUploadResult {
    return {
      success: true,
      session_id: `mock_session_${Date.now()}`,
      file_upload_id: `mock_upload_${Date.now()}`,
      projects_created: 25,
      quality_score: 0.87,
      processing_time: 3.2,
      insights: {
        data_quality: {
          overall_score: 0.87,
          processing_steps: 3,
          total_processing_time: 3.2
        },
        data_summary: {
          total_rows: 25,
          total_columns: 12,
          departments: 6,
          budget_range: "15K - 750K",
          fiscal_years: [2024, 2025, 2026]
        },
        quality_issues: [
          "Missing department info in 3 rows",
          "Budget validation needed for 4 projects",
          "Incomplete project descriptions in 2 rows"
        ],
        recommendations: [
          "Consider adding more detailed project descriptions",
          "Review budget allocations for accuracy",
          "Add risk assessment for high-budget projects"
        ]
      },
      recommendations: [
        "Data quality is good (87%) but could be improved with more detailed descriptions",
        "Consider adding risk assessments for projects over 500K",
        "Review budget allocations for accuracy - 4 projects need validation",
        "Add more detailed project timelines for better planning"
      ],
      processing_details: {
        steps_completed: 3,
        overall_success: true,
        agent_results: [
          {
            agent: 'data_processor',
            success: true,
            processing_time: 1.1,
            insights: {
              columns_mapped: 12,
              rows_processed: 25,
              data_cleaning_applied: true,
              file_structure_valid: true,
              headers_detected: 12,
              data_types_identified: 8,
              duplicate_rows_removed: 2,
              null_values_handled: 15
            },
            errors: [],
            warnings: [
              "Missing department info in 3 rows (rows 7, 12, 18)",
              "Incomplete project descriptions in 2 rows (rows 5, 15)",
              "Inconsistent date formats detected in 4 rows"
            ]
          },
          {
            agent: 'validator',
            success: true,
            processing_time: 0.9,
            insights: {
              business_rules_checked: 8,
              data_integrity_validated: true,
              format_compliance_verified: true,
              budget_constraints_validated: true,
              date_ranges_verified: true,
              department_codes_validated: true,
              project_categories_verified: true
            },
            errors: [],
            warnings: [
              "Budget validation needed for 4 projects (IDs: PRJ-001, PRJ-007, PRJ-012, PRJ-019)",
              "Project timeline exceeds 5 years for 2 projects",
              "Budget allocation exceeds department limits for 1 project"
            ]
          },
          {
            agent: 'enricher',
            success: true,
            processing_time: 1.2,
            insights: {
              metadata_added: true,
              risk_scores_calculated: 25,
              priority_scores_calculated: 25,
              project_categories_assigned: 25,
              department_mappings_enhanced: 3,
              budget_optimization_suggestions: 8,
              timeline_recommendations: 12,
              resource_allocation_insights: 15
            },
            errors: [],
            warnings: [
              "High-risk projects detected: 3 projects with risk score > 0.8",
              "Budget optimization opportunities identified for 8 projects",
              "Resource allocation conflicts detected for 2 projects"
            ]
          }
        ]
      },
      message: 'Upload processed successfully with comprehensive AI-powered insights and recommendations'
    };
  }
}

// Export singleton instance
export const smartUploadService = new SmartUploadService(); 
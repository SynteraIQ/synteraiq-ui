export interface AOPUploadResponse {
  success: boolean;
  message: string;
  data?: {
    fileName: string;
    fileSize: number;
    uploadId: string;
    processedItems: {
      budgetLines: number;
      projects: number;
      departments: number;
    };
  };
  error?: string;
}

export interface AOPValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class AOPService {
  private static instance: AOPService;

  private constructor() {}

  public static getInstance(): AOPService {
    if (!AOPService.instance) {
      AOPService.instance = new AOPService();
    }
    return AOPService.instance;
  }

  /**
   * Upload AOP file to the server
   */
  async uploadAOP(file: File): Promise<AOPUploadResponse> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'aop');

      const response = await fetch('/api/upload-aop', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: result.error || 'Upload failed',
          message: 'Upload failed'
        };
      }

      return {
        success: true,
        message: result.message,
        data: result.data
      };

    } catch (error) {
      console.error('AOP upload error:', error);
      return {
        success: false,
        error: 'Network error occurred',
        message: 'Upload failed due to network error'
      };
    }
  }

  /**
   * Validate AOP file before upload
   */
  validateAOPFile(file: File): AOPValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check file type
    const allowedExtensions = ['.xlsx', '.xls'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    
    if (!allowedExtensions.includes(fileExtension)) {
      errors.push('File must be an Excel file (.xlsx or .xls)');
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      errors.push('File size must be less than 10MB');
    }

    // Check file name
    if (file.name.length > 100) {
      warnings.push('File name is very long');
    }

    // Check for special characters in filename
    const specialChars = /[<>:"/\\|?*]/;
    if (specialChars.test(file.name)) {
      warnings.push('File name contains special characters');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Get AOP template download URL
   */
  getTemplateDownloadUrl(): string {
    // TODO: Replace with actual template URL
    return '/api/aop-template';
  }

  /**
   * Get upload history for the current user
   */
  async getUploadHistory(): Promise<any[]> {
    try {
      const response = await fetch('/api/aop-uploads');
      if (!response.ok) {
        throw new Error('Failed to fetch upload history');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching upload history:', error);
      return [];
    }
  }

  /**
   * Delete an uploaded AOP file
   */
  async deleteAOP(uploadId: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/upload-aop/${uploadId}`, {
        method: 'DELETE',
      });
      return response.ok;
    } catch (error) {
      console.error('Error deleting AOP:', error);
      return false;
    }
  }
}

// Export singleton instance
export const aopService = AOPService.getInstance(); 
'use client';

import React, { useState, useRef } from 'react';
import { 
  Button, 
  Card,
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@synteraiq/design-system';
import { 
  Upload,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle,
  Download,
  Calendar,
  Clock,
  RefreshCw,
  Eye,
  Edit,
  Info,
  AlertTriangle,
  Shield
} from 'lucide-react';
import { toast } from 'sonner';

interface AopFile {
  id: string;
  fileName: string;
  fiscalYear: string;
  uploadDate: string;
  status: 'processing' | 'validated' | 'error' | 'active';
  version: number;
  uploadedBy: string;
  size: string;
  projectCount?: number;
  totalBudget?: string;
  errors?: ValidationError[];
  departments?: string[];
}

interface ValidationError {
  type: 'column' | 'data' | 'duplicate';
  message: string;
  row?: number;
  column?: string;
  severity: 'error' | 'warning';
}

export default function AopPage() {
  const [selectedFiscalYear, setSelectedFiscalYear] = useState<string>('FY2025');
  const [aopFiles, setAopFiles] = useState<AopFile[]>([
    {
      id: '1',
      fileName: 'AOP_FY2025_Final.xlsx',
      fiscalYear: 'FY2025',
      uploadDate: '2024-01-15 10:30 AM',
      status: 'active',
      version: 3,
      uploadedBy: 'John Doe',
      size: '2.4 MB',
      projectCount: 145,
      totalBudget: '₹7.5Cr',
      departments: ['IT', 'Security', 'Facilities', 'Marketing']
    },
    {
      id: '2',
      fileName: 'AOP_FY2024_Final.xlsx',
      fiscalYear: 'FY2024',
      uploadDate: '2023-01-10 09:15 AM',
      status: 'validated',
      version: 5,
      uploadedBy: 'Jane Smith',
      size: '1.8 MB',
      projectCount: 120,
      totalBudget: '₹6.8Cr',
      departments: ['IT', 'Operations', 'HR']
    }
  ]);
  
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [showValidationDialog, setShowValidationDialog] = useState(false);
  const [currentValidation, setCurrentValidation] = useState<ValidationError[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generate fiscal years
  const currentYear = new Date().getFullYear();
  const fiscalYears = Array.from({ length: 5 }, (_, i) => {
    const year = currentYear + 2 - i;
    return `FY${year}`;
  });

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const validateFile = (file: File): ValidationError[] => {
    const errors: ValidationError[] = [];
    
    // Check file type
    const validExtensions = ['.xlsx', '.xls', '.csv'];
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!validExtensions.includes(fileExtension)) {
      errors.push({
        type: 'data',
        message: 'Invalid file type. Please upload Excel (.xlsx, .xls) or CSV files only.',
        severity: 'error'
      });
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      errors.push({
        type: 'data',
        message: 'File size exceeds 10MB limit.',
        severity: 'error'
      });
    }

    // Simulate validation checks
    if (Math.random() > 0.7) {
      errors.push({
        type: 'column',
        message: 'Missing required column: "Project Name"',
        column: 'Project Name',
        severity: 'error'
      });
    }

    if (Math.random() > 0.8) {
      errors.push({
        type: 'data',
        message: 'Null budget values found in 3 rows',
        row: 15,
        severity: 'warning'
      });
    }

    if (Math.random() > 0.9) {
      errors.push({
        type: 'duplicate',
        message: 'Duplicate project names detected: "IT Infrastructure Upgrade"',
        row: 25,
        severity: 'warning'
      });
    }

    return errors;
  };

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(0);
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    // Validate file
    setTimeout(() => {
      const errors = validateFile(file);
      
      if (errors.length > 0) {
        setCurrentValidation(errors);
        setShowValidationDialog(true);
        
        const hasErrors = errors.some(e => e.severity === 'error');
        
        if (hasErrors) {
          toast.error('File validation failed', {
            description: 'Please fix the errors and try again.'
          });
        } else {
          // Only warnings, allow upload
          const newAop: AopFile = {
            id: Date.now().toString(),
            fileName: file.name,
            fiscalYear: selectedFiscalYear,
            uploadDate: new Date().toLocaleString(),
            status: 'validated',
            version: 1,
            uploadedBy: 'Current User',
            size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
            errors: errors
          };
          
          setAopFiles(prev => [newAop, ...prev]);
          toast.warning('File uploaded with warnings', {
            description: 'Please review the validation warnings.'
          });
        }
      } else {
        // No errors
        const newAop: AopFile = {
          id: Date.now().toString(),
          fileName: file.name,
          fiscalYear: selectedFiscalYear,
          uploadDate: new Date().toLocaleString(),
          status: 'processing',
          version: 1,
          uploadedBy: 'Current User',
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        };
        
        setAopFiles(prev => [newAop, ...prev]);
        
        // Simulate processing
        setTimeout(() => {
          setAopFiles(prev => prev.map(f => 
            f.id === newAop.id 
              ? { 
                  ...f, 
                  status: 'active',
                  projectCount: Math.floor(Math.random() * 100) + 50,
                  totalBudget: `₹${(Math.random() * 10 + 1).toFixed(1)}Cr`,
                  departments: ['IT', 'Security', 'Operations']
                } 
              : f
          ));
          
          toast.success('AOP uploaded successfully!', {
            description: `${file.name} has been processed and activated.`
          });
        }, 3000);
      }
      
      setIsUploading(false);
      setUploadProgress(0);
    }, 2500);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'validated':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'processing':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'error':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'validated':
        return <Shield className="h-4 w-4 text-blue-600" />;
      case 'processing':
        return <RefreshCw className="h-4 w-4 text-yellow-600 animate-spin" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg">
            <Upload className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">AOP Management</h1>
            <p className="text-sm text-muted-foreground">
              Upload and manage Annual Operating Plans by fiscal year
            </p>
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <Card className="mb-6">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Upload New AOP</h2>
            <Select value={selectedFiscalYear} onValueChange={setSelectedFiscalYear}>
              <SelectTrigger className="w-40">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Select fiscal year" />
              </SelectTrigger>
              <SelectContent>
                {fiscalYears.map(year => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Drop Zone */}
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
              dragActive 
                ? 'border-primary bg-primary/5' 
                : 'border-border hover:border-primary/50'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileSelect}
              className="hidden"
            />
            
            <FileSpreadsheet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            
            {isUploading ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Uploading and validating...</p>
                <div className="w-64 mx-auto">
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{uploadProgress}%</p>
              </div>
            ) : (
              <>
                <p className="text-sm font-medium mb-2">
                  Drag and drop your AOP file here, or click to browse
                </p>
                <p className="text-xs text-muted-foreground mb-4">
                  Supports Excel (.xlsx, .xls) and CSV files up to 10MB
                </p>
                <Button onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-4 w-4 mr-2" />
                  Select File
                </Button>
              </>
            )}
          </div>

          {/* Requirements Info */}
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
            <div className="flex gap-2">
              <Info className="h-4 w-4 text-blue-600 mt-0.5" />
              <div className="text-xs text-blue-700 dark:text-blue-400">
                <p className="font-medium mb-1">Required columns:</p>
                <ul className="list-disc list-inside space-y-0.5 text-blue-600 dark:text-blue-300">
                  <li>Project Name, Department, Budget Amount, Start Date, End Date</li>
                  <li>All budget values must be non-null</li>
                  <li>Project names must be unique within department</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Uploaded AOPs */}
      <Card>
        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4">Uploaded AOPs</h2>
          
          <div className="space-y-3">
            {aopFiles.map((file) => (
              <div 
                key={file.id}
                className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <FileSpreadsheet className="h-10 w-10 text-purple-600 mt-1" />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium">{file.fileName}</h3>
                        <Badge className={getStatusColor(file.status)}>
                          <span className="flex items-center gap-1">
                            {getStatusIcon(file.status)}
                            {file.status}
                          </span>
                        </Badge>
                        {file.version > 1 && (
                          <Badge variant="outline" className="text-xs">
                            v{file.version}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {file.fiscalYear}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {file.uploadDate}
                        </span>
                        <span>{file.size}</span>
                        <span>by {file.uploadedBy}</span>
                      </div>
                      
                      {file.projectCount && (
                        <div className="flex items-center gap-4 mt-2">
                          <Badge variant="secondary" className="text-xs">
                            {file.projectCount} Projects
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            Total: {file.totalBudget}
                          </Badge>
                          {file.departments && (
                            <span className="text-xs text-muted-foreground">
                              {file.departments.join(', ')}
                            </span>
                          )}
                        </div>
                      )}
                      
                      {file.errors && file.errors.length > 0 && (
                        <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-950/30 rounded flex items-center gap-2">
                          <AlertTriangle className="h-3 w-3 text-yellow-600" />
                          <span className="text-xs text-yellow-700 dark:text-yellow-400">
                            {file.errors.length} validation warning{file.errors.length > 1 ? 's' : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                    {file.status === 'active' && (
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Validation Dialog */}
      <Dialog open={showValidationDialog} onOpenChange={setShowValidationDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>File Validation Report</DialogTitle>
            <DialogDescription>
              Review the validation results before proceeding
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {currentValidation.map((error, idx) => (
              <div 
                key={idx}
                className={`p-3 rounded-lg border ${
                  error.severity === 'error' 
                    ? 'bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800' 
                    : 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950/30 dark:border-yellow-800'
                }`}
              >
                <div className="flex items-start gap-2">
                  {error.severity === 'error' ? (
                    <AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${
                      error.severity === 'error' ? 'text-red-700' : 'text-yellow-700'
                    }`}>
                      {error.message}
                    </p>
                    {(error.row || error.column) && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {error.row && `Row: ${error.row}`}
                        {error.row && error.column && ' | '}
                        {error.column && `Column: ${error.column}`}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowValidationDialog(false)}>
              Close
            </Button>
            {currentValidation.every(e => e.severity === 'warning') && (
              <Button onClick={() => setShowValidationDialog(false)}>
                Continue with Warnings
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
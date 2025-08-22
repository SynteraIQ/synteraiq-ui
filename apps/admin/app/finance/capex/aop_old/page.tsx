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
import { SmartUploadComponent } from '@/components/SmartUploadComponent';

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
    // setTimeout(() => {
    //   // const errors = validateFile(file);

    //   if (errors.length > 0) {
    //     setCurrentValidation(errors);
    //     setShowValidationDialog(true);

    //     const hasErrors = errors.some(e => e.severity === 'error');

    //     if (hasErrors) {
    //       toast.error('File validation failed', {
    //         description: 'Please fix the errors and try again.'
    //       });
    //     } else {
    //       // Only warnings, allow upload
    //       const newAop: AopFile = {
    //         id: Date.now().toString(),
    //         fileName: file.name,
    //         fiscalYear: selectedFiscalYear,
    //         uploadDate: new Date().toLocaleString(),
    //         status: 'validated',
    //         version: 1,
    //         uploadedBy: 'Current User',
    //         size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
    //         errors: errors
    //       };

    //       setAopFiles(prev => [newAop, ...prev]);
    //       toast.warning('File uploaded with warnings', {
    //         description: 'Please review the validation warnings.'
    //       });
    //     }
    //   } else {
    //     // No errors
    //     const newAop: AopFile = {
    //       id: Date.now().toString(),
    //       fileName: file.name,
    //       fiscalYear: selectedFiscalYear,
    //       uploadDate: new Date().toLocaleString(),
    //       status: 'processing',
    //       version: 1,
    //       uploadedBy: 'Current User',
    //       size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
    //     };

    //     setAopFiles(prev => [newAop, ...prev]);
    //     // TODO- make this aop upload work with the fetch here, keep the previous 
    //     // Simulate processing
    //     setTimeout(() => {
    //       setAopFiles(prev => prev.map(f =>
    //         f.id === newAop.id
    //           ? {
    //             ...f,
    //             status: 'active',
    //             projectCount: Math.floor(Math.random() * 100) + 50,
    //             totalBudget: `₹${(Math.random() * 10 + 1).toFixed(1)}Cr`,
    //             departments: ['IT', 'Security', 'Operations']
    //           }
    //           : f
    //       ));

    //       toast.success('AOP uploaded successfully!', {
    //         description: `${file.name} has been processed and activated.`
    //       });
    //     }, 3000);
    //   }

    //   setIsUploading(false);
    //   setUploadProgress(0);
    // }, 2500);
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
      <SmartUploadComponent
        onUploadComplete={() => console.log("hi there")}
      />

      {/* Uploaded AOPs */}
      {/* <AopUploadHistoryComponent /> */}
    </div>
  );
}
'use client';

import { Badge, Button, Card, Skeleton } from "@synteraiq/design-system";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  FileSpreadsheet,
  Hash,
  Loader2,
  TrendingUp,
  Upload,
  Users,
  XCircle
} from 'lucide-react';
import { useState } from 'react';
import type { AopUploadHistory } from "@/src/features/aop/model/types";
import { useAopIQ } from '@/app/finance/capex/aop/AopIQContext';

// Status badge configuration
const statusConfig = {
  active: {
    variant: 'default' as const,
    icon: CheckCircle2,
    className: 'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20'
  },
  processing: {
    variant: 'secondary' as const,
    icon: Loader2,
    className: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20'
  },
  failed: {
    variant: 'destructive' as const,
    icon: XCircle,
    className: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20'
  },
  archived: {
    variant: 'outline' as const,
    icon: Clock,
    className: 'bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20'
  }
};

function formatFileSize(bytes: string): string {
  const size = parseInt(bytes);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  if (hours < 48) return 'Yesterday';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function AopUploadHistoryComponent() {
  const { uploadHistory, handleUploadClick, selectedUpload } = useAopIQ();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  const aopFiles = uploadHistory;
  const isLoading = !aopFiles;
  const error = null;

  if (isLoading) {
    return (
      <Card className="border-0 shadow-sm">
        <div className="p-6">
          <Skeleton className="h-6 w-32 mb-4" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-0 shadow-sm">
        <div className="p-6">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertCircle className="h-5 w-5" />
            <span>Failed to load upload history</span>
          </div>
        </div>
      </Card>
    );
  }

  const files = aopFiles || [];

  return (
    <Card className="border-0 shadow-sm overflow-hidden">
      <div className="p-6 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              Upload History
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Track and manage your AOP file uploads
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-normal">
              <Hash className="h-3 w-3 mr-1" />
              {files.length} Total
            </Badge>
          </div>
        </div>
      </div>

      <div className="p-6">
        {files.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto h-24 w-24 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
              <Upload className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              No uploads yet
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Upload your first AOP file to get started
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {files.map((file) => {
              const StatusIcon = statusConfig[file.status].icon;
              const isExpanded = expandedId === file.id;
              
              return (
                <div
                  key={file.id}
                  className={`group relative bg-white dark:bg-gray-900 border rounded-xl hover:shadow-md transition-all duration-200 cursor-pointer ${
                    selectedUpload?.id === file.id 
                      ? 'border-blue-500 dark:border-blue-400 shadow-md' 
                      : 'border-gray-200 dark:border-gray-800'
                  }`}
                  onClick={() => handleUploadClick(file)}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        {/* File Icon */}
                        <div className="relative">
                          <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-sm">
                            <FileSpreadsheet className="h-6 w-6 text-white" />
                          </div>
                          {file.version > 1 && (
                            <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                              {file.version}
                            </div>
                          )}
                        </div>

                        {/* File Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                              {file.fileName}
                            </h3>
                            <Badge 
                              variant={statusConfig[file.status].variant}
                              className={`${statusConfig[file.status].className} px-2 py-0.5`}
                            >
                              <StatusIcon className={`h-3 w-3 mr-1 ${file.status === 'processing' ? 'animate-spin' : ''}`} />
                              {file.status}
                            </Badge>
                          </div>

                          {/* Metadata Row */}
                          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              FY {file.fiscalYear}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {formatDate(file.uploadDate)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="h-3.5 w-3.5" />
                              {file.uploadedBy}
                            </span>
                            <span className="text-gray-500">
                              {formatFileSize(file.size)}
                            </span>
                          </div>

                          {/* Stats Row */}
                          {file.projectCount > 0 && (
                            <div className="flex items-center gap-3 mt-3">
                              <Badge variant="secondary" className="bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 border-0">
                                <TrendingUp className="h-3 w-3 mr-1" />
                                {file.projectCount} Projects
                              </Badge>
                              <Badge variant="secondary" className="bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-0">
                                Total: {file.totalBudget}
                              </Badge>
                              {file.departments && file.departments.length > 0 && (
                                <span className="text-xs text-gray-500 dark:text-gray-500">
                                  {file.departments.slice(0, 2).join(', ')}
                                  {file.departments.length > 2 && ` +${file.departments.length - 2}`}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Error Alert */}
                          {file.errors && file.errors.length > 0 && (
                            <div className="mt-3 px-3 py-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg flex items-center gap-2">
                              <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                              <span className="text-sm text-amber-700 dark:text-amber-400">
                                {file.errors.length} validation {file.errors.length === 1 ? 'warning' : 'warnings'}
                              </span>
                            </div>
                          )}

                          {/* Expandable Details */}
                          {isExpanded && (
                            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                              <div className="grid grid-cols-3 gap-4 text-sm">
                                <div>
                                  <span className="text-gray-500 dark:text-gray-500">Created</span>
                                  <p className="font-medium text-gray-900 dark:text-gray-100">
                                    {file.projectsCreated || 0} projects
                                  </p>
                                </div>
                                <div>
                                  <span className="text-gray-500 dark:text-gray-500">Updated</span>
                                  <p className="font-medium text-gray-900 dark:text-gray-100">
                                    {file.projectsUpdated || 0} projects
                                  </p>
                                </div>
                                <div>
                                  <span className="text-gray-500 dark:text-gray-500">Skipped</span>
                                  <p className="font-medium text-gray-900 dark:text-gray-100">
                                    {file.projectsSkipped || 0} projects
                                  </p>
                                </div>
                              </div>
                              {file.versionNote && (
                                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                  <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {file.versionNote}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedId(isExpanded ? null : file.id);
                          }}
                          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        >
                          <ChevronRight className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => e.stopPropagation()}
                          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Status Indicator Line */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl ${
                    file.status === 'active' ? 'bg-green-500' :
                    file.status === 'processing' ? 'bg-blue-500' :
                    file.status === 'failed' ? 'bg-red-500' :
                    'bg-gray-400'
                  }`} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}
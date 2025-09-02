'use client';

import { useFetchAOPUploadHistory } from "@/src/features/aop/api/useFetchAOPUploadHistory";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton } from "@synteraiq/design-system";
import {
  AlertTriangle,
  Calendar,
  CheckCircle,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  History,
  Package,
  TrendingUp,
  User,
  XCircle
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function AopUploadHistory() {
  const { data: uploadHistory, isLoading, error } = useFetchAOPUploadHistory();

  // Loading state
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-blue-600" />
            <span>Upload History</span>
          </CardTitle>
          <CardDescription>
            Recent AOP file uploads
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border rounded-lg p-4">
              <Skeleton className="h-4 w-48 mb-2" />
              <Skeleton className="h-3 w-64" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-blue-600" />
            <span>Upload History</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-sm">Failed to load upload history</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Get the last 5 uploads for display
  const recentUploads = uploadHistory?.items?.slice(0, 5) || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5 text-blue-600" />
          <span>Upload History</span>
        </CardTitle>
        <CardDescription>
          Recent AOP file uploads and their processing status
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {recentUploads.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileSpreadsheet className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">No upload history available</p>
            <p className="text-xs mt-1">Upload your first AOP file to get started</p>
          </div>
        ) : (
          recentUploads.map((upload) => (
            <div
              key={upload.id}
              className="border rounded-lg p-4 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <FileSpreadsheet className="h-10 w-10 text-purple-600 mt-1 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    {/* File name and status */}
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-medium text-sm truncate">{upload.fileName}</h3>
                      <Badge 
                        variant={
                          upload.status === 'active' ? 'default' :
                          upload.status === 'processing' ? 'secondary' :
                          upload.status === 'failed' ? 'destructive' :
                          'outline'
                        }
                        className="text-xs"
                      >
                        <span className="flex items-center gap-1">
                          {upload.status === 'active' && <CheckCircle className="h-3 w-3" />}
                          {upload.status === 'failed' && <XCircle className="h-3 w-3" />}
                          {upload.status === 'processing' && <Clock className="h-3 w-3 animate-spin" />}
                          {upload.status}
                        </span>
                      </Badge>
                      {upload.version > 1 && (
                        <Badge variant="outline" className="text-xs">
                          v{upload.version}
                        </Badge>
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        FY {upload.fiscalYear}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(upload.uploadedAt), { addSuffix: true })}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {upload.uploadedBy}
                      </span>
                    </div>

                    {/* Project summary */}
                    {upload.projectCount > 0 && (
                      <div className="flex items-center gap-3 flex-wrap">
                        <Badge variant="secondary" className="text-xs">
                          <Package className="h-3 w-3 mr-1" />
                          {upload.projectCount} Projects
                        </Badge>
                        {upload.projectsCreated > 0 && (
                          <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                            <TrendingUp className="h-3 w-3 mr-1" />
                            {upload.projectsCreated} Created
                          </Badge>
                        )}
                        {upload.projectsUpdated > 0 && (
                          <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                            {upload.projectsUpdated} Updated
                          </Badge>
                        )}
                        {upload.projectsSkipped > 0 && (
                          <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-700">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            {upload.projectsSkipped} Skipped
                          </Badge>
                        )}
                        {upload.projectsFailed && upload.projectsFailed > 0 && (
                          <Badge variant="secondary" className="text-xs bg-red-100 text-red-700">
                            <XCircle className="h-3 w-3 mr-1" />
                            {upload.projectsFailed} Failed
                          </Badge>
                        )}
                        {upload.totalBudget && upload.totalBudget !== "0" && (
                          <span className="text-xs font-medium text-gray-600">
                            Total: ₹{upload.totalBudget}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Version note */}
                    {upload.versionNote && (
                      <p className="text-xs text-muted-foreground mt-2 italic">
                        Note: {upload.versionNote}
                      </p>
                    )}

                    {/* Errors/Warnings */}
                    {upload.errors && upload.errors.length > 0 && (
                      <div className="mt-2 p-2 bg-red-50 dark:bg-red-950/30 rounded">
                        <div className="flex items-start gap-2">
                          <XCircle className="h-3 w-3 text-red-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <span className="text-xs font-medium text-red-700 dark:text-red-400">
                              {upload.errorCount || upload.errors.length} error{(upload.errorCount || upload.errors.length) > 1 ? 's' : ''} occurred:
                            </span>
                            <ul className="text-xs text-red-600 dark:text-red-400 mt-1 space-y-0.5">
                              {/* Group and count duplicate errors */}
                              {Array.from(new Set(upload.errors)).slice(0, 3).map((error, idx) => {
                                const count = upload.errors?.filter(e => e === error).length || 1;
                                return (
                                  <li key={idx} className="ml-2">
                                    • {error} {count > 1 && `(${count}x)`}
                                  </li>
                                );
                              })}
                              {upload.errors.length > 3 && (
                                <li className="ml-2 italic">...and {upload.errors.length - 3} more</li>
                              )}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-1 ml-2">
                  <Button variant="ghost" size="sm" title="View details">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" title="Download file">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}

        {/* Show more button if there are more than 5 uploads */}
        {uploadHistory && uploadHistory.items && uploadHistory.items.length > 5 && (
          <div className="text-center pt-2">
            <Button variant="outline" size="sm">
              View all {uploadHistory.items.length} uploads
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
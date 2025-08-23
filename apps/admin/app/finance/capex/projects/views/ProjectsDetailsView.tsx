'use client';

import { Card, Badge, Button } from '@synteraiq/design-system';
import { FolderOpen, Calendar, User, DollarSign, FileText, MapPin, Clock, Eye, Edit } from 'lucide-react';
import { useProjectsIQ } from '../ProjectsIQContext';

export function ProjectsDetailsView() {
  const { selectedProject } = useProjectsIQ();

  if (!selectedProject) {
    return (
      <div className="p-6 text-center">
        <FolderOpen className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
          No Project Selected
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Select a project from the list to view details
        </p>
      </div>
    );
  }

  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'destructive';
      case 'in-progress': return 'secondary';
      default: return 'default';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
            <FolderOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              {selectedProject.name}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {selectedProject.project_no}
            </p>
          </div>
        </div>
        <Badge variant={getStatusColor(selectedProject.status)}>
          {selectedProject.status}
        </Badge>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-0 bg-gray-50 dark:bg-gray-800/50">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-4 w-4 text-gray-500" />
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Budget</p>
            </div>
            <p className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {formatBudget(selectedProject.total_budget)}
            </p>
          </div>
        </Card>

        <Card className="border-0 bg-gray-50 dark:bg-gray-800/50">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-4 w-4 text-gray-500" />
              <p className="text-sm text-gray-600 dark:text-gray-400">Type</p>
            </div>
            <p className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {selectedProject.type}
            </p>
          </div>
        </Card>
      </div>

      {/* Project Information */}
      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
          Project Information
        </h4>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Department</span>
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {selectedProject.department}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Priority</span>
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {selectedProject.priority || 'Medium'}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Created</span>
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {new Date(selectedProject.created_at).toLocaleDateString()}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Nature</span>
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {selectedProject.nature || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      {selectedProject.description && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
            Description
          </h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {selectedProject.description}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-4">
        <Button className="flex-1" size="sm">
          <Eye className="h-4 w-4 mr-1" />
          View Details
        </Button>
        <Button variant="outline" className="flex-1" size="sm">
          <Edit className="h-4 w-4 mr-1" />
          Edit
        </Button>
      </div>
    </div>
  );
}
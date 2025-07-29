import { AlertCircle, CheckCircle, Clock, FileText, TrendingUp } from "lucide-react";

export const statusColors = {
    draft: 'bg-gray-100 text-gray-800',
    submitted: 'bg-blue-100 text-blue-800',
    under_review: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    in_progress: 'bg-purple-100 text-purple-800'
  };
  
export const priorityColors = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-blue-100 text-blue-800',
    high: 'bg-orange-100 text-orange-800',
    critical: 'bg-red-100 text-red-800'
};

export const statusIcons = {
    draft: Clock,
    submitted: FileText,
    under_review: AlertCircle,
    approved: CheckCircle,
    rejected: AlertCircle,
    in_progress: TrendingUp
};
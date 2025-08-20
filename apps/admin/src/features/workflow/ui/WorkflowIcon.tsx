import { CheckCircle, Clock, PauseCircle, XCircle } from 'lucide-react';

export const WorkflowIcon = ({ status }: { status: string }) => {
    switch (status) {
        case 'completed':
            return <CheckCircle className="h-4 w-4 text-green-600" />;
        case 'in_progress':
            return <Clock className="h-4 w-4 text-orange-600 animate-pulse" />;
        case 'on_hold':
            return <PauseCircle className="h-4 w-4 text-yellow-600" />;
        case 'rejected':
            return <XCircle className="h-4 w-4 text-red-600" />;
        default:
            return <div className="h-4 w-4 rounded-full border-2 border-gray-300" />;
    }
};
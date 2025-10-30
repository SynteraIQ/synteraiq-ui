'use client';

import { Button } from '@synteraiq/design-system';
import { Play } from 'lucide-react';
import { toast } from 'sonner';

interface ManualTriggerButtonProps {
    nodeData: Record<string, unknown>;
    onManualTrigger?: (nodeData: Record<string, unknown>) => void;
}

/**
 * ManualTriggerButton - Button component for manually triggering workflow execution
 * 
 * Features:
 * - Displays a "Run Workflow" button
 * - Calls onManualTrigger callback when clicked
 * - Shows toast message if callback is not provided
 */
export function ManualTriggerButton({ nodeData, onManualTrigger }: ManualTriggerButtonProps) {
    const handleClick = (e: React.MouseEvent) => {
        // Prevent event from bubbling to node click handler
        e.stopPropagation();

        if (onManualTrigger) {
            onManualTrigger(nodeData);
        } else {
            toast.info('Manual trigger requires onManualTrigger prop to work', {
                description: 'Please provide the onManualTrigger callback to the WorkflowBuilder component',
                duration: 4000,
            });
        }
    };

    return (
        <div className="mt-2">
            <Button
                size="sm"
                variant="default"
                onClick={handleClick}
                className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
            >
                <Play className="h-3.5 w-3.5" />
                Run Workflow
            </Button>
        </div>
    );
}



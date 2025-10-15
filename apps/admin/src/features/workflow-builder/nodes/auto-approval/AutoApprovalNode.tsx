import { memo, useCallback, useState } from 'react';
import { Button, Input, cn, formatCurrency } from '@synteraiq/design-system';
import { Edit, GitBranch, IndianRupee } from 'lucide-react';
import { AutoApprovalNodeProps } from './auto-approval-node.types';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { useNodeDimensions } from '../../hooks/use-node-dimensions';

/**
 * AutoApprovalNode - A conditional approval node based on amount threshold
 *
 * Features:
 * - Editable amount threshold
 * - Both source and target handles (schema-driven)
 * - Orange/yellow styling for conditional nodes
 * - Shows current amount threshold in view mode
 * - Conditional logic display
 * - Uses schema-driven handles from workflow schema store
 */
export const AutoApprovalNode = memo(({ data, id }: AutoApprovalNodeProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [labelValue, setLabelValue] = useState(data.label);
    const [amountValue, setAmountValue] = useState(data.amount ?? 0);
    const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('autoApproval'));
    const dimensionClasses = useNodeDimensions('autoApproval', id);

    /**
     * Handle label edit
     */
    const handleLabelKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            // In a real implementation, update the node data here
            console.log('Updated label:', labelValue);
            console.log('Updated amount:', amountValue);
            setIsEditing(false);
        } else if (e.key === 'Escape') {
            setLabelValue(data.label);
            setAmountValue(data.amount);
            setIsEditing(false);
        }
    }, [labelValue, amountValue, data.label, data.amount]);

    /**
     * Handle amount change
     */
    const handleAmountChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(e.target.value) || 0;
        setAmountValue(value);
    }, []);

    return (
        <div className={cn("bg-orange-50 border-2 border-orange-500 rounded-md shadow-md", dimensionClasses)}>
            {/* Node content */}
            <div className="p-4 space-y-3 h-full overflow-auto">
                {isEditing ? (
                    // Edit mode - Show inputs
                    <>
                        <div>
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                Label
                            </label>
                            <Input
                                value={labelValue}
                                onChange={(e) => setLabelValue(e.target.value)}
                                onKeyDown={handleLabelKeyDown}
                                className="text-sm h-8"
                                placeholder="Enter label..."
                            />
                        </div>

                        <div>
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                Amount Threshold (₹)
                            </label>
                            <Input
                                type="number"
                                value={amountValue}
                                onChange={handleAmountChange}
                                onKeyDown={handleLabelKeyDown}
                                className="text-sm h-8"
                                placeholder="Enter amount threshold..."
                                min="0"
                                step="1000"
                            />
                        </div>

                        <div className="flex justify-end pt-1">
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                    // In a real implementation, update the node data here
                                    console.log('Updated label:', labelValue);
                                    console.log('Updated amount:', amountValue);
                                    setIsEditing(false);
                                }}
                                className="h-7 text-xs"
                            >
                                Done
                            </Button>
                        </div>
                    </>
                ) : (
                    // View mode - Show current values
                    <>
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <div className="bg-orange-500 rounded-full p-1">
                                    <GitBranch className="h-4 w-4 text-white" />
                                </div>
                                <h3 className="text-sm font-semibold text-orange-800">
                                    {labelValue}
                                </h3>
                            </div>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setIsEditing(true)}
                                className="h-6 w-6 p-0"
                            >
                                <Edit className="h-3 w-3" />
                            </Button>
                        </div>

                        <div className="space-y-2">
                            <div className="text-xs text-orange-600">
                                Conditional Auto Approval
                            </div>

                            <div className="bg-orange-100 border border-orange-200 rounded p-2">
                                <div className="flex items-center gap-1 text-xs font-medium text-orange-800">
                                    <IndianRupee className="h-3 w-3" />
                                    <span>Threshold: ₹{formatCurrency(amountValue, { useShortForm: false, decimals: 0 })}</span>
                                </div>
                                <div className="text-xs text-orange-600 mt-1">
                                    Auto-approve if amount ≤ threshold
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Schema-driven handles */}
            {handles.map(handle => (
                <SchemaHandle
                    key={handle.id}
                    handleSchema={handle}
                    sourceNodeId={id}
                    className="!bg-orange-500 !border-orange-500"
                />
            ))}
        </div>
    );
});

AutoApprovalNode.displayName = 'AutoApprovalNode';

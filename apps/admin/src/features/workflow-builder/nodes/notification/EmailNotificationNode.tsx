import { memo, useCallback, useState } from 'react';
import { Button, Input, cn } from '@synteraiq/design-system';
import { Edit, Mail, User } from 'lucide-react';
import { EmailNotificationNodeProps } from './email-notification-node.types';
import { useWorkflowSchemaStore } from '../../model/use-workflow-schema-store';
import { SchemaHandle } from '../../ui/SchemaHandle/SchemaHandle';
import { useNodeDimensions } from '../../hooks/use-node-dimensions';

/**
 * EmailNotificationNode - A node for sending email notifications
 *
 * Features:
 * - Editable recipient and message fields
 * - Both source and target handles (schema-driven)
 * - Blue styling for notification nodes
 * - Shows notification details in view mode
 * - Uses schema-driven handles from workflow schema store
 */
export const EmailNotificationNode = memo(({ data, id }: EmailNotificationNodeProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [labelValue, setLabelValue] = useState(data.label);
    const [recipientValue, setRecipientValue] = useState(data.recipient);
    const [messageValue, setMessageValue] = useState(data.message);
    const handles = useWorkflowSchemaStore(state => state.getHandlesForNode('emailNotification'));
    const dimensionClasses = useNodeDimensions('emailNotification', id);

    /**
     * Handle input key down
     */
    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            // In a real implementation, update the node data here
            console.log('Updated label:', labelValue);
            console.log('Updated recipient:', recipientValue);
            console.log('Updated message:', messageValue);
            setIsEditing(false);
        } else if (e.key === 'Escape') {
            setLabelValue(data.label);
            setRecipientValue(data.recipient);
            setMessageValue(data.message);
            setIsEditing(false);
        }
    }, [labelValue, recipientValue, messageValue, data.label, data.recipient, data.message]);

    return (
        <div className={cn("bg-blue-50 border-2 border-blue-500 rounded-md shadow-md", dimensionClasses)}>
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
                                onKeyDown={handleKeyDown}
                                className="text-sm h-8"
                                placeholder="Enter label..."
                            />
                        </div>

                        <div>
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                Recipient
                            </label>
                            <Input
                                value={recipientValue}
                                onChange={(e) => setRecipientValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className="text-sm h-8"
                                placeholder="Enter recipient..."
                            />
                        </div>

                        <div>
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                Message/Subject
                            </label>
                            <Input
                                value={messageValue}
                                onChange={(e) => setMessageValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className="text-sm h-8"
                                placeholder="Enter message..."
                            />
                        </div>

                        <div className="flex justify-end pt-1">
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                    // In a real implementation, update the node data here
                                    console.log('Updated label:', labelValue);
                                    console.log('Updated recipient:', recipientValue);
                                    console.log('Updated message:', messageValue);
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
                                <div className="bg-blue-500 rounded-full p-1">
                                    <Mail className="h-4 w-4 text-white" />
                                </div>
                                <h3 className="text-sm font-semibold text-blue-800">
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
                            <div className="text-xs text-blue-600">
                                Email Notification
                            </div>

                            <div className="bg-blue-100 border border-blue-200 rounded p-2 space-y-1">
                                <div className="flex items-center gap-1 text-xs">
                                    <User className="h-3 w-3 text-blue-600" />
                                    <span className="font-medium text-blue-800">To:</span>
                                    <span className="text-blue-700">{recipientValue || 'Not set'}</span>
                                </div>
                                <div className="flex items-start gap-1 text-xs">
                                    <Mail className="h-3 w-3 text-blue-600 mt-0.5 flex-shrink-0" />
                                    <span className="font-medium text-blue-800">Message:</span>
                                    <span className="text-blue-700">{messageValue || 'Not set'}</span>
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
                    className="!bg-blue-500 !border-blue-500"
                />
            ))}
        </div>
    );
});

EmailNotificationNode.displayName = 'EmailNotificationNode';

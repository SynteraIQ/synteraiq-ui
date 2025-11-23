import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useReactFlow, Node } from '@xyflow/react';
import { Button, ScrollArea } from '@synteraiq/design-system';
import { X, ChevronRight, Loader2 } from 'lucide-react';
import { cn } from '@synteraiq/design-system';
import { DynamicForm } from '../DynamicForm/DynamicForm';
import { DynamicIcon } from '../DynamicIcon/DynamicIcon';
import { useWorkflowSchemaContext } from '../../providers/use-workflow-schema-context';
import { getHeaderConfig } from '../../utils/node-utils';
import { StepDetailsPanelProps } from './step-details-panel.types';

/**
 * StepDetailsPanel - Side panel for configuring workflow steps
 *
 * Modern UX pattern similar to n8n, Zapier, and Make.com:
 * - Slides in from the right when a node is selected
 * - Shows configuration form for the selected node
 * - Non-intrusive - canvas remains visible
 * - Smooth animations and transitions
 *
 * @example
 * ```tsx
 * <StepDetailsPanel
 *   selectedNode={selectedNode}
 *   isOpen={isPanelOpen}
 *   onClose={() => setIsPanelOpen(false)}
 * />
 * ```
 */
export function StepDetailsPanel({
    selectedNode,
    isOpen,
    onClose,
}: StepDetailsPanelProps) {
    const { setNodes } = useReactFlow();
    const { schema, getConfigDataSchema, readonly } = useWorkflowSchemaContext();
    const [formKey, setFormKey] = useState(0); // Key to force form re-render
    const [isFormLoading, setIsFormLoading] = useState(true);

    // Debug logging
    console.log('[StepDetailsPanel] Rendered with:', {
        hasSelectedNode: !!selectedNode,
        selectedNodeId: selectedNode?.id,
        isOpen,
        hasSchema: !!schema,
        selectedNode: selectedNode
    });

    // Reset form when selectedNode changes
    useEffect(() => {
        if (selectedNode) {
            console.log('[StepDetailsPanel] Selected node changed:', selectedNode.id);
            setIsFormLoading(true);
            setFormKey(prev => prev + 1);

            // Simulate a small delay to show loading state, then hide it
            const timer = setTimeout(() => {
                setIsFormLoading(false);
            }, 300);

            return () => clearTimeout(timer);
        }
    }, [selectedNode?.id]);

    const dataSchema = selectedNode ? getConfigDataSchema(String(selectedNode.data.nodeType)) : null;
    const headerConfig = selectedNode && schema ? getHeaderConfig(schema, String(selectedNode.data.nodeType)) : null;

    console.log('[StepDetailsPanel] DataSchema check:', {
        hasDataSchema: !!dataSchema,
        nodeType: selectedNode?.data.nodeType,
        dataSchema
    });

    /**
     * Handle form save from the configuration panel
     */
    const handleSave = useCallback((formData: Record<string, unknown>) => {
        if (!selectedNode) return;

        setNodes((nds) =>
            nds.map((n) =>
                n.id === selectedNode.id ? { ...n, data: { ...n.data, ...formData } } : n
            )
        );
        onClose();
    }, [selectedNode, setNodes, onClose]);

    /**
     * Handle form cancel
     */
    const handleCancel = useCallback(() => {
        onClose();
    }, [onClose]);

    // Don't render if no node is selected or panel is closed
    if (!selectedNode || !isOpen) {
        console.log('[StepDetailsPanel] Early return - no node or not open');
        return null;
    }

    // Don't render if no dataSchema (node is not configurable)
    if (!dataSchema) {
        console.log('[StepDetailsPanel] No dataSchema, not rendering');
        return null;
    }

    console.log('[StepDetailsPanel] Creating panel content...');

    const panelContent = (
        <>
            {/* Backdrop overlay - semi-transparent, clickable to close */}
            <div
                className={cn(
                    'fixed inset-0 bg-black/20 transition-opacity z-40',
                    isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                )}
                onClick={onClose}
            />

            {/* Side Panel - z-40 so dropdowns (z-50) appear above */}
            <div
                className={cn(
                    'fixed top-0 right-0 h-full bg-background border-l border-border shadow-2xl z-40',
                    'transition-transform duration-300 ease-in-out',
                    'flex flex-col',
                    'w-full sm:w-[480px] lg:w-[520px]',
                    isOpen ? 'translate-x-0' : 'translate-x-full'
                )}
            >
                {/* Panel Header */}
                <div className="flex-shrink-0 border-b border-border bg-muted/30">
                    <div className="px-6 py-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                                {/* Node Icon */}
                                {headerConfig?.icon && (
                                    <div className={cn(
                                        'rounded-lg p-2 flex-shrink-0',
                                        headerConfig.iconBackground
                                    )}>
                                        <DynamicIcon
                                            name={headerConfig.icon}
                                            className={cn('h-5 w-5', headerConfig.iconColor)}
                                        />
                                    </div>
                                )}

                                {/* Title */}
                                <div>
                                    <h2 className="text-lg font-semibold text-foreground">
                                        Configure Step
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        {String(selectedNode.data.label || selectedNode.data.nodeType)}
                                    </p>
                                </div>
                            </div>

                            {/* Close button */}
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onClose}
                                className="h-8 w-8 p-0 rounded-full"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        {/* Breadcrumb */}
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span>Workflow</span>
                            <ChevronRight className="h-3 w-3" />
                            <span className="text-foreground font-medium">
                                {String(selectedNode.data.nodeType)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Panel Content - Scrollable */}
                <ScrollArea className="flex-1 px-6">
                    <div className="py-6">
                        {/* Loading State */}
                        {isFormLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="flex flex-col items-center gap-3">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                    <p className="text-sm text-muted-foreground">Loading configuration...</p>
                                </div>
                            </div>
                        ) : (
                            /* Configuration Form */
                            <DynamicForm
                                key={formKey}
                                dataSchema={dataSchema}
                                initialData={selectedNode.data}
                                onSave={handleSave}
                                onCancel={handleCancel}
                            />
                        )}
                    </div>
                </ScrollArea>

                {/* Panel Footer - Optional help text */}
                <div className="flex-shrink-0 border-t border-border bg-muted/20 px-6 py-3">
                    <p className="text-xs text-muted-foreground">
                        {readonly
                            ? 'This workflow is in read-only mode'
                            : 'Configure the step parameters above and click Save to apply changes'
                        }
                    </p>
                </div>
            </div>
        </>
    );

    // Render using portal to ensure it's at the document body level
    // This prevents z-index and overflow issues from parent containers
    console.log('[StepDetailsPanel] About to render portal, document exists:', typeof document !== 'undefined');

    if (typeof document !== 'undefined') {
        console.log('[StepDetailsPanel] Rendering via portal to body');
        return createPortal(panelContent, document.body);
    }

    console.log('[StepDetailsPanel] No document, returning null (SSR)');
    return null;
}

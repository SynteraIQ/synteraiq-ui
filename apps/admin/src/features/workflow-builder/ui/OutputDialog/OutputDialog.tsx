import { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Button,
} from '@synteraiq/design-system';
import { Copy, Check } from 'lucide-react';
import JsonView from '@uiw/react-json-view';
import { darkTheme } from '@uiw/react-json-view/dark';
import { lightTheme } from '@uiw/react-json-view/light';
import { useTheme } from 'next-themes';
import { OutputDialogProps } from './output-dialog.types';
import { parseWorkflow } from '../../utils/workflow-parser';

/**
 * OutputDialog - Displays workflow in split-pane layout
 *
 * Features:
 * - Split view: Workflow (left) and Raw Data (right)
 * - Interactive JSON viewers with syntax highlighting
 * - Theme-aware styling (dark/light)
 * - Independent copy buttons for each panel
 * - Collapsible JSON trees
 */
export function OutputDialog({ open, onOpenChange, nodes, edges }: OutputDialogProps) {
  const [copiedWorkflow, setCopiedWorkflow] = useState(false);
  const [copiedRaw, setCopiedRaw] = useState(false);
  const { theme } = useTheme();

  /**
   * Parse workflow into linked list structure
   */
  const workflow = useMemo(() => parseWorkflow(nodes, edges), [nodes, edges]);

  /**
   * Raw data structure
   */
  const rawData = useMemo(() => ({
    nodes,
    edges,
  }), [nodes, edges]);

  /**
   * Determine JSON viewer theme based on app theme
   */
  const jsonTheme = theme === 'dark' ? darkTheme : lightTheme;

  /**
   * Copy workflow JSON to clipboard
   */
  const handleCopyWorkflow = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(workflow, null, 2));
      setCopiedWorkflow(true);
      setTimeout(() => setCopiedWorkflow(false), 2000);
    } catch (err) {
      console.error('Failed to copy workflow:', err);
    }
  };

  /**
   * Copy raw data JSON to clipboard
   */
  const handleCopyRaw = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(rawData, null, 2));
      setCopiedRaw(true);
      setTimeout(() => setCopiedRaw(false), 2000);
    } catch (err) {
      console.error('Failed to copy raw data:', err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-7xl w-[95vw] h-[90vh] p-0 gap-0 flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>Workflow Output</DialogTitle>
          <DialogDescription>
            View your workflow structure (parsed) and raw data (original nodes/edges)
          </DialogDescription>
        </DialogHeader>

        {/* Split Pane Layout - Fixed height calculation */}
        <div className="flex-1 min-h-0 px-6 pb-2">
          <div className="grid grid-cols-2 gap-4 h-full">
            {/* Left Panel: Workflow (Parsed) */}
            <div className="flex flex-col border border-border rounded-lg overflow-hidden bg-card h-full">
              {/* Panel Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30 flex-shrink-0">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Workflow Structure</h3>
                  <p className="text-xs text-muted-foreground">
                    {workflow.steps.length} steps • {workflow.metadata.totalNodes} total nodes
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCopyWorkflow}
                  className="gap-2 h-8"
                >
                  {copiedWorkflow ? (
                    <>
                      <Check className="h-3 w-3" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </Button>
              </div>

              {/* JSON Viewer - Scrollable */}
              <div className="flex-1 min-h-0 overflow-auto p-4">
                <JsonView
                  value={workflow}
                  style={jsonTheme}
                  collapsed={1}
                  displayDataTypes={false}
                  displayObjectSize={false}
                  enableClipboard={false}
                />
              </div>
            </div>

            {/* Right Panel: Raw Data */}
            <div className="flex flex-col border border-border rounded-lg overflow-hidden bg-card h-full">
              {/* Panel Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30 flex-shrink-0">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Raw Data</h3>
                  <p className="text-xs text-muted-foreground">
                    {nodes.length} nodes • {edges.length} edges
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCopyRaw}
                  className="gap-2 h-8"
                >
                  {copiedRaw ? (
                    <>
                      <Check className="h-3 w-3" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </Button>
              </div>

              {/* JSON Viewer - Scrollable */}
              <div className="flex-1 min-h-0 overflow-auto p-4">
                <JsonView
                  value={rawData}
                  style={jsonTheme}
                  collapsed={2}
                  displayDataTypes={false}
                  displayObjectSize={false}
                  enableClipboard={false}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-border flex-shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Button,
} from '@synteraiq/design-system';
import { Copy, Check } from 'lucide-react';
import { OutputDialogProps } from './output-dialog.types';

/**
 * OutputDialog - Displays workflow nodes and edges as formatted JSON
 *
 * Features:
 * - Formatted JSON display with syntax highlighting
 * - Copy to clipboard functionality
 * - Theme-aware styling
 * - Scrollable content for large workflows
 */
export function OutputDialog({ open, onOpenChange, nodes, edges }: OutputDialogProps) {
  const [copied, setCopied] = useState(false);

  /**
   * Prepare the output data
   */
  const outputData = {
    nodes,
    edges,
    metadata: {
      nodeCount: nodes.length,
      edgeCount: edges.length,
      exportedAt: new Date().toISOString(),
    },
  };

  const jsonString = JSON.stringify(outputData, null, 2);

  /**
   * Copy JSON to clipboard
   */
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Workflow Output</DialogTitle>
          <DialogDescription>
            Export your workflow as JSON. You can copy this data to save or share your workflow configuration.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col space-y-3">
          {/* Statistics */}
          <div className="flex gap-4 text-xs text-muted-foreground">
            <span>Nodes: {nodes.length}</span>
            <span>Edges: {edges.length}</span>
          </div>

          {/* JSON Output */}
          <div className="flex-1 overflow-auto">
            <pre className="bg-muted text-foreground rounded-md p-4 text-xs overflow-auto max-h-[50vh] border border-border">
              <code>{jsonString}</code>
            </pre>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button onClick={handleCopy} className="gap-2">
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy JSON
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { memo } from 'react';
import { NodeCatalogProps } from './node-catalog.types';
import { Card } from '@synteraiq/design-system';

/**
 * NodeCatalog - A catalog of available node types that can be added to the workflow
 *
 * Features:
 * - Fixed position on the left side of the screen
 * - Displays available node types as clickable cards
 * - Shows icon, name, and description for each node type
 * - Clicking a card triggers the onNodeSelect callback
 */
export const NodeCatalog = memo(({ nodeTypes, onNodeSelect }: NodeCatalogProps) => {
  return (
    <div className="fixed left-4 top-20 z-50 w-64 space-y-2">
      <div className="bg-card border rounded-md shadow-lg p-3">
        <h3 className="text-sm font-semibold text-foreground mb-3">
          Add Nodes
        </h3>
        <div className="space-y-2">
          {nodeTypes.map((nodeType) => {
            const Icon = nodeType.icon;
            return (
              <Card
                key={nodeType.type}
                className="p-3 cursor-pointer hover:bg-accent hover:border-primary transition-colors"
                onClick={() => onNodeSelect(nodeType)}
              >
                <div className="flex items-start gap-2">
                  <div className="p-1.5 bg-primary/10 rounded">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-foreground">
                      {nodeType.label}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {nodeType.description}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
});

NodeCatalog.displayName = 'NodeCatalog';

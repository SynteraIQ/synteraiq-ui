import { LucideIcon } from 'lucide-react';

/**
 * Definition for a node type in the catalog
 */
export interface NodeTypeDefinition {
  /**
   * Unique identifier for the node type
   */
  type: string;
  /**
   * Display name for the node
   */
  label: string;
  /**
   * Brief description of what the node does
   */
  description: string;
  /**
   * Icon to display for the node
   */
  icon: LucideIcon;
  /**
   * Default data to include when creating a new node of this type
   */
  defaultData: Record<string, unknown>;
}

/**
 * Props for the NodeCatalog component
 */
export interface NodeCatalogProps {
  /**
   * Available node types to display in the catalog
   */
  nodeTypes: NodeTypeDefinition[];
  /**
   * Callback when a node type is selected
   * @param nodeType - The selected node type definition
   */
  onNodeSelect: (nodeType: NodeTypeDefinition) => void;
}

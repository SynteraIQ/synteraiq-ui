import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
  WorkflowSchema,
  NodeSchema,
  HandleSchema,
  NodeDataSchema,
  NodeType,
} from './workflow-schema.types';

interface WorkflowSchemaStore {
  schema: WorkflowSchema | null;
  readonly: boolean;
  setSchema: (schema: WorkflowSchema) => void;
  setReadonly: (readonly: boolean) => void;
  getNodeSchema: (nodeType: NodeType) => NodeSchema | undefined;
  getHandlesForNode: (nodeType: NodeType) => HandleSchema[];
  getConstraints: (nodeType: NodeType) => NodeSchema['constraints'] | undefined;
  getDataSchema: (nodeType: NodeType) => NodeDataSchema | undefined;
  getDefaultData: (nodeType: NodeType) => Record<string, unknown> | undefined;
  getDisplayInfo: (nodeType: NodeType) => NodeSchema['display'] | undefined;
  getConfigDataSchema: (nodeType: NodeType) => NodeDataSchema | undefined;
  isGroup: (nodeType: NodeType) => boolean;
  getAllowedChildren: (nodeType: NodeType) => NodeType[];
  getBlockedChildren: (nodeType: NodeType) => NodeType[];
  getEmptyStateMessage: (nodeType: NodeType) => string | undefined;
  isLabelEditable: (nodeType: NodeType) => boolean;
}

export const useWorkflowSchemaStore = create<WorkflowSchemaStore>()(
  devtools(
    (set, get) => ({
      schema: null,
      readonly: false,

      setSchema: (schema: WorkflowSchema) => {
        set({ schema }, false, 'setSchema');
      },

      setReadonly: (readonly: boolean) => {
        set({ readonly }, false, 'setReadonly');
      },

      getNodeSchema: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return undefined;
        return schema.nodeSchemas[nodeType];
      },

      getHandlesForNode: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return [];
        const nodeSchema = schema.nodeSchemas[nodeType];
        return nodeSchema?.handles || [];
      },

      getConstraints: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return undefined;
        const nodeSchema = schema.nodeSchemas[nodeType];
        return nodeSchema?.constraints;
      },

      getDataSchema: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return undefined;
        const nodeSchema = schema.nodeSchemas[nodeType];
        return nodeSchema?.dataSchema;
      },

      getDefaultData: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return undefined;
        const nodeSchema = schema.nodeSchemas[nodeType];
        return nodeSchema?.defaultData;
      },

      getDisplayInfo: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return undefined;
        const nodeSchema = schema.nodeSchemas[nodeType];
        return nodeSchema?.display;
      },

      getConfigDataSchema: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return undefined;
        const nodeSchema = schema.nodeSchemas[nodeType];
        return nodeSchema?.config?.dataSchema;
      },

      isGroup: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return false;
        const nodeSchema = schema.nodeSchemas[nodeType];
        return nodeSchema?.constraints?.isGroup || false;
      },

      getAllowedChildren: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return [];
        const nodeSchema = schema.nodeSchemas[nodeType];
        return nodeSchema?.constraints?.childrenType || [];
      },
      getBlockedChildren: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return [];
        const nodeSchema = schema.nodeSchemas[nodeType];
        return nodeSchema?.constraints?.blockedChildrenTypes || [];
      },

      getEmptyStateMessage: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return undefined;
        const nodeSchema = schema.nodeSchemas[nodeType];
        return nodeSchema?.display.emptyStateMessage;
      },

      isLabelEditable: (nodeType: NodeType) => {
        const { schema } = get();
        if (!schema) return false;
        const nodeSchema = schema.nodeSchemas[nodeType];
        return nodeSchema?.header?.labelEditable || false;
      },
    }),
    {
      name: 'workflow-schema-store',
    }
  )
);

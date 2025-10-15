import { HandleSchema } from '../../model/workflow-schema.types';

export interface SchemaHandleProps {
  handleSchema: HandleSchema;
  className?: string;
  sourceNodeId: string;
}

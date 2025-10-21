import { ContentFieldMapping } from '../../model/workflow-schema.types';

/**
 * Props for the DynamicNodeContent component
 */
export interface DynamicNodeContentProps {
    /** Node data containing field values */
    data: Record<string, unknown>;

    /** Field mappings defining how to render content */
    fields: ContentFieldMapping[];
}


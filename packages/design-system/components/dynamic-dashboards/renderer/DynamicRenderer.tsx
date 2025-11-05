'use client';

/**
 * DynamicRenderer Component
 * 
 * Core rendering engine for dynamic components.
 * Interprets schemas and renders registered components with proper layout.
 */

import React, { useMemo } from 'react';
import { BaseComponentSchema } from '../types/schema.types';
import { componentRegistry } from '../registry/registry';
import { generateLayoutClasses, validateSchema, generateComponentKey } from './utils';
import { cn } from '../../../utils/cn';

export interface DynamicRendererProps {
    /** Component schema to render */
    schema: BaseComponentSchema;
    /** Optional index for key generation */
    index?: number;
}

/**
 * DynamicRenderer - Renders components from schema definitions
 */
export function DynamicRenderer({ schema, index }: DynamicRendererProps) {
    // Validate schema structure
    if (!validateSchema(schema)) {
        return (
            <div className="p-4 border border-red-300 bg-red-50 rounded-md">
                <p className="text-red-800 text-sm font-medium">Invalid Component Schema</p>
                <p className="text-red-600 text-xs mt-1">Component ID: {(schema as any)?.id || 'unknown'}</p>
            </div>
        );
    }

    // Look up component in registry
    const registryEntry = componentRegistry.get(schema.type);

    if (!registryEntry) {
        return (
            <div className="p-4 border border-amber-300 bg-amber-50 rounded-md">
                <p className="text-amber-800 text-sm font-medium">Unknown Component Type</p>
                <p className="text-amber-600 text-xs mt-1">
                    Type: <code className="bg-amber-100 px-1 rounded">{schema.type}</code> (ID: {schema.id})
                </p>
                <p className="text-amber-600 text-xs mt-1">
                    Available types: {componentRegistry.getTypes().join(', ') || 'none'}
                </p>
            </div>
        );
    }

    const Component = registryEntry.component;

    // Generate layout classes
    const layoutClasses = useMemo(() => {
        return generateLayoutClasses(schema.layout);
    }, [schema.layout]);

    // Generate unique key
    const componentKey = generateComponentKey(schema, index);

    // Handle recursive rendering for layout components with children
    const enhancedProps = useMemo(() => {
        const props = { ...schema.props };

        // If component has children schemas, render them recursively
        if (props.children && Array.isArray(props.children)) {
            props.children = props.children.map((childSchema: BaseComponentSchema, idx: number) => (
                <DynamicRenderer key={generateComponentKey(childSchema, idx)} schema={childSchema} index={idx} />
            ));
        }

        return props;
    }, [schema.props]);

    // Render component with layout wrapper
    return (
        <div key={componentKey} className={layoutClasses}>
            <Component {...enhancedProps} />
        </div>
    );
}


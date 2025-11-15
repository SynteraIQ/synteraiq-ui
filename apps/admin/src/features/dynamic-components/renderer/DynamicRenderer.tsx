'use client';

/**
 * DynamicRenderer Component
 * 
 * Core rendering engine for dynamic components.
 * Interprets schemas and renders registered components with proper layout and validation.
 */

import React, { useMemo } from 'react';
import { BaseComponentSchema } from '../types/schema.types';
import { componentRegistry } from '../registry/registry';
import { generateLayoutClasses, validateSchema, generateComponentKey } from './utils';
import { validateProps } from '../validation/validate-props';

export interface DynamicRendererProps {
    /** Component schema to render (single or array) */
    schema: BaseComponentSchema | BaseComponentSchema[];
    /** Optional index for key generation */
    index?: number;
    /** Optional callback for component interactions */
    onCallback?: (type: string, message: string) => void;
}

/**
 * DynamicRenderer - Renders components from schema definitions
 * Supports both single schemas and arrays of schemas
 */
export function DynamicRenderer({ schema, index, onCallback }: DynamicRendererProps) {
    // Handle array of schemas
    if (Array.isArray(schema)) {
        return (
            <>
                {schema.map((s, i) => (
                    <DynamicRenderer key={generateComponentKey(s, i)} schema={s} index={i} onCallback={onCallback} />
                ))}
            </>
        );
    }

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
                    Type: <code className="bg-amber-100 px-1 rounded">{schema.type}</code> (ID: {schema.id ?? 'auto'})
                </p>
                <p className="text-amber-600 text-xs mt-1">
                    Available types: {componentRegistry.getTypes().join(', ') || 'none'}
                </p>
            </div>
        );
    }

    const Component = registryEntry.component;

    // Validate props against JSON Schema if metadata is available
    const metadata = componentRegistry.getMetadata(schema.type);
    if (metadata && metadata.propsSchema) {
        const validation = validateProps(schema.props, metadata.propsSchema, schema.type);

        if (!validation.valid) {
            return (
                <div className="p-4 border border-red-300 bg-red-50 rounded-md">
                    <p className="text-red-800 text-sm font-medium">Props Validation Failed</p>
                    <p className="text-red-600 text-xs mt-1">Component: {schema.type} (ID: {schema.id ?? 'auto'})</p>
                    {validation.errors && validation.errors.length > 0 && (
                        <ul className="mt-2 space-y-1">
                            {validation.errors.map((error, idx) => (
                                <li key={idx} className="text-xs text-red-600">• {error}</li>
                            ))}
                        </ul>
                    )}
                </div>
            );
        }
    }

    // Generate layout classes
    const layoutClasses = useMemo(() => {
        return generateLayoutClasses(schema.layout);
    }, [schema.layout]);

    // Generate unique key
    const componentKey = generateComponentKey(schema, index);

    // Handle recursive rendering for layout components with children
    const enhancedProps = useMemo(() => {
        const props = { ...schema.props };

        if (typeof props.status === 'undefined' && schema.status) {
            props.status = schema.status;
        }

        // If component has children schemas, render them recursively
        if (props.children && Array.isArray(props.children)) {
            props.children = props.children.map((childSchema: BaseComponentSchema, idx: number) => (
                <DynamicRenderer key={generateComponentKey(childSchema, idx)} schema={childSchema} index={idx} onCallback={onCallback} />
            ));
        }

        return props;
    }, [schema.props, schema.status, onCallback]);

    // Render component with layout wrapper
    return (
        <div key={componentKey} className={layoutClasses}>
            <Component {...enhancedProps} onCallback={onCallback} />
        </div>
    );
}


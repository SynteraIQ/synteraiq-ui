"use client"

import React, { useState } from "react"
import { ChevronDown, ChevronRight, Copy, Check } from "lucide-react"
import { Button } from "../ui/Button/Button"

interface JSONDisplayProps {
    data: any
    title?: string
    maxHeight?: string
    className?: string
    collapsible?: boolean
    defaultCollapsed?: boolean
}

export function JSONDisplay({
    data,
    title,
    maxHeight = "300px",
    className = "",
    collapsible = true,
    defaultCollapsed = false
}: JSONDisplayProps) {
    const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed)
    const [copied, setCopied] = useState(false)

    const toggleCollapse = () => {
        if (collapsible) {
            setIsCollapsed(!isCollapsed)
        }
    }

    const copyToClipboard = async () => {
        try {
            const jsonString = JSON.stringify(data, null, 2)
            await navigator.clipboard.writeText(jsonString)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (error) {
            console.error('Failed to copy to clipboard:', error)
        }
    }

    const formatJSON = (obj: any, indent: number = 0): string => {
        if (obj === null) return 'null'
        if (typeof obj === 'undefined') return 'undefined'
        if (typeof obj === 'string') return `"${obj}"`
        if (typeof obj === 'number' || typeof obj === 'boolean') return String(obj)

        if (Array.isArray(obj)) {
            if (obj.length === 0) return '[]'
            const items = obj.map(item => ' '.repeat(indent + 2) + formatJSON(item, indent + 2))
            return `[\n${items.join(',\n')}\n${' '.repeat(indent)}]`
        }

        if (typeof obj === 'object') {
            const keys = Object.keys(obj)
            if (keys.length === 0) return '{}'
            const items = keys.map(key =>
                ' '.repeat(indent + 2) + `"${key}": ${formatJSON(obj[key], indent + 2)}`
            )
            return `{\n${items.join(',\n')}\n${' '.repeat(indent)}}`
        }

        return String(obj)
    }

    const renderJSON = () => {
        try {
            // Special handling for plain string messages
            if (typeof data === 'string' && (data === 'No cost details provided' || data.startsWith('No '))) {
                return (
                    <div className="text-sm text-gray-400 italic p-3">
                        {data}
                    </div>
                )
            }
            
            const formatted = formatJSON(data)
            return (
                <pre className="text-xs font-mono text-gray-800 bg-gray-50 p-3 rounded-md overflow-x-auto whitespace-pre-wrap">
                    {formatted}
                </pre>
            )
        } catch (error) {
            // If JSON formatting fails, display as plain text
            return (
                <pre className="text-xs font-mono text-gray-800 bg-gray-50 p-3 rounded-md overflow-x-auto whitespace-pre-wrap">
                    {data}
                </pre>
            )
        }
    }

    return (
        <div className={`border border-gray-200 rounded-md ${className}`}>
            {(title || collapsible) && (
                <div className="flex items-center justify-between p-2 bg-gray-50 border-b border-gray-200">
                    <div className="flex items-center space-x-2">
                        {collapsible && (
                            <button
                                type="button"
                                onClick={toggleCollapse}
                                className="p-1 hover:bg-gray-200 rounded transition-colors"
                            >
                                {isCollapsed ? (
                                    <ChevronRight className="h-4 w-4 text-gray-600" />
                                ) : (
                                    <ChevronDown className="h-4 w-4 text-gray-600" />
                                )}
                            </button>
                        )}
                        {title && (
                            <span className="text-sm font-medium text-gray-700">{title}</span>
                        )}
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={copyToClipboard}
                        className="h-6 w-6 p-0"
                        type="button"
                    >
                        {copied ? (
                            <Check className="h-3 w-3 text-green-600" />
                        ) : (
                            <Copy className="h-3 w-3 text-gray-600" />
                        )}
                    </Button>
                </div>
            )}

            {!isCollapsed && (
                <div
                    className="overflow-y-auto"
                    style={{ maxHeight }}
                >
                    {renderJSON()}
                </div>
            )}
        </div>
    )
} 
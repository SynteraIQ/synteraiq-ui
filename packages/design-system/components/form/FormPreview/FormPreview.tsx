"use client"

import React from "react"
import { FormPreviewField } from "./FormPreviewField"
import { Button } from "../../ui/Button/Button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "../../ui/Card/Card"


export interface FormPreviewProps {
    title: string
    className?: string
    children?: React.ReactNode
    isEditing?: boolean
    action?: React.ReactNode
}

export function FormPreview({
    title,
    className,
    children,
    isEditing,
    action,
}: FormPreviewProps) {
    // Separate FormPreviewField children from other children
    const formFields: React.ReactElement[] = []
    const otherChildren: React.ReactNode[] = []

    React.Children.forEach(children, (child) => {
        if (React.isValidElement(child) && child.type === FormPreviewField) {
            formFields.push(child)
        } else {
            otherChildren.push(child)
        }
    })

    return (
        <Card className={`w-full  ${className || ""}`}>
            <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold">{title}</CardTitle>
                    {action && (
                        <div className="flex items-center">
                            {action}
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardContent className="space-y-3 flex flex-col">
                {/* Render FormPreviewField children with onFieldChange prop injection */}

                {formFields.map((field, index) =>
                    React.cloneElement(field, {
                        key: field.key || index,
                        _isEditing: isEditing,
                        ...(field.props || {})
                    } as any)
                )}



            </CardContent>
            <CardFooter>
                {otherChildren}

            </CardFooter>
        </Card>
    )
}
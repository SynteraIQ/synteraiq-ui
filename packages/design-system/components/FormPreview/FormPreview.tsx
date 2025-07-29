"use client"

import React from "react"
import { FormPreviewField } from "./FormPreviewField"
import { Button, Card, CardContent, CardHeader, CardTitle, CardFooter } from "@synteraiq/ui-kit"


export interface FormPreviewProps {
    title: string
    className?: string
    children?: React.ReactNode
    isEditing?: boolean
}

export function FormPreview({
    title,
    className,
    children,
    isEditing,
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
                <CardTitle className="text-lg font-semibold">{title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 flex flex-col">
                {/* Render FormPreviewField children with onFieldChange prop injection */}

                {formFields.map((field, index) =>
                    React.cloneElement(field, {
                        key: field.key || index,
                        _isEditing: isEditing,
                        ...field.props
                    })
                )}



            </CardContent>
            <CardFooter>
                {otherChildren}

            </CardFooter>
        </Card>
    )
}
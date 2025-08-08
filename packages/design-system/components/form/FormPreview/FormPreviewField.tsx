"use client"

import React from "react"
import { Description } from "../Description/Description"
import { cn } from "../../../utils"


interface FormFieldProps {
    name: string
    value: string | number
    customDisplay?: React.ReactNode
    children: React.ReactNode
    _isEditing?: boolean
    error?: string | any
}

export function FormPreviewField({ name, value, _isEditing, children, customDisplay, error }: FormFieldProps) {


    const Title = () => {
        return (
            <div className="flex items-center my-2 justify-between">
                <span className={cn("text-sm font-medium text-gray-700", error && "text-red-500")}>{name}
                </span>
                {error && (
                    <Description className="pl-2" error>{error}</Description>
                )}
            </div>
            
        )
    }


    return (
        <div className="flex flex-col">

            {_isEditing ? (
                <div className="flex flex-col space-y-2">
                    <Title />
                    {children}
                </div>
            ) : (
                <div className="py-2 px-3 rounded-md">
                    <Title />
                    {customDisplay ? customDisplay : (
                        <>
                            {value ? (
                                <div className="text-sm text-gray-900 break-words">{value}</div>
                            ) : (
                                <div className="text-xs text-gray-500 break-words">No value</div>
                            )}
                        </>
                    )}
                </div>
            )}
            
        </div>
    )
}

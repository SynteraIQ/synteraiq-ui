'use client';

import { ReactElement, useMemo, useState } from "react"
import { Textarea } from "../../../shadcn"
import { getJsonOrPlainText, isJson, isValidJson } from "../../../utils"

interface JsonInputProps extends Omit<React.ComponentProps<"textarea">, 'onChange'> {
    defaultValue?: any
    onChange: (value: any) => void
    placeholder?: string
    description?: string
}

export const JsonInput = ({
    defaultValue,
    onChange,
    placeholder,
    description,
    ...props
}: JsonInputProps): ReactElement => {

    const [currentValue, setCurrentValue] = useState<string>('')

    const parsedDefaultValue = useMemo(() => {
        return getJsonOrPlainText(defaultValue)
    }, [defaultValue])

    const renderDescriptionOrError = () => {
        if (currentValue && !isValidJson(currentValue)) {
            return (
                <div className="text-xs text-red-500 mb-2">
                    Please, enter a Valid JSON.
                </div>
            )
        }

        return (
            <div className="text-xs text-gray-500 mb-2">
                {description || 'You can enter plain text or JSON.'}
            </div>
        )
    }

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value
        setCurrentValue(value)
        onChange(e)
    }

    return (
        <>
            <Textarea
                defaultValue={parsedDefaultValue}
                onChange={handleChange}
                placeholder={placeholder}
                rows={4}
                className="text-xs"
                {...props}
            />
            {renderDescriptionOrError()}

        </>
    )
}
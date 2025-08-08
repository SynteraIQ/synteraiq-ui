import { ReactElement, useMemo, useRef } from "react"
import { Textarea } from "../../shadcn"
import { getJsonOrPlainText, isJson, isValidJson } from "../../utils"

interface JsonInputProps extends Omit<React.ComponentProps<"textarea">, 'onChange'> {
    defaultValue?: any
    onChange: (value: any) => void
    placeholder?: string
}

export const JsonInput = ({
    defaultValue,
    onChange,
    placeholder,
    ...props
}: JsonInputProps): ReactElement => {

    const textAreaRef = useRef<HTMLTextAreaElement>(null)

    const parsedDefaultValue = useMemo(() => {
        return getJsonOrPlainText(defaultValue)
    }, [defaultValue])

    const renderDescriptionOrError = () => {
        const currentValue = textAreaRef?.current?.value || ''

        console.log(currentValue)

        if (currentValue && isJson(currentValue) && !isValidJson(currentValue)) {
            return (
                <div className="text-xs text-red-500 mb-2">
                    Please, enter a Valid JSON.
                </div>
            )
        }

        return (
            <div className="text-xs text-gray-500 mb-2">
                You can enter plain text or JSON.
            </div>
        )


    }

    return (
        <>
            <Textarea
                ref={textAreaRef}
                defaultValue={parsedDefaultValue}
                onChange={(e) => onChange(e)}
                placeholder={placeholder}
                rows={4}
                className="text-xs"
                {...props}
            />
            {renderDescriptionOrError()}

        </>
    )
}
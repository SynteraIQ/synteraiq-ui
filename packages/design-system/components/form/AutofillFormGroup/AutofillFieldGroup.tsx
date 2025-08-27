"use client"

import React, { useEffect, useState } from "react"
import { cn } from "../../../"
import { Button } from "../../"
import { CheckIcon, Loader2, RefreshCwIcon, X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import {
    ConfidenceBadge,
    AnimatedFieldWrapper,
    animations
} from "./AutofillAnimations"

export interface AutofillFieldGroupData {
    value: string | number;
    confidence: number;
    generating?: boolean;
}

interface AutofillFieldGroupProps {
    fieldKey: string
    label: string
    children: React.ReactNode
    autofillData?: AutofillFieldGroupData
    disabled?: boolean
    actionCallback?: (fieldKey: string, action: 'accept' | 'retry' | 'reject') => void
}

export function AutofillFieldGroup({
    fieldKey,
    label,
    children,
    autofillData,
    disabled,
    actionCallback
}: AutofillFieldGroupProps) {
    const [showSparkles, setShowSparkles] = useState(false)

    useEffect(() => {
        console.log('Autofill data addelle:', autofillData);
        if (autofillData?.value) {
            setShowSparkles(true)
            const timer = setTimeout(() => setShowSparkles(false), 3000)
            return () => clearTimeout(timer)
        }
    }, [autofillData?.value])

    const enhancedChildren = React.Children.map(children, (child) => {
        if (React.isValidElement(child) && autofillData?.value) {
            console.log('Autofill data:', autofillData);

            return (
                <AnimatedFieldWrapper
                    showSparkles={showSparkles}
                    hasValue={!!autofillData}
                >
                    {React.cloneElement(child as React.ReactElement<any>, {
                        className: cn(
                            (child.props as any).className,
                            "border-green-500 focus:border-green-600",
                            "shadow-green-200/50 shadow-sm",
                            "transition-all duration-300"
                        ),
                        value: autofillData.value,
                    })}
                </AnimatedFieldWrapper>
            )
        }
        return child
    })

    return (
        <div className="flex flex-col">
            <div className="flex items-center my-2 justify-between">
                <div className="flex items-center gap-2">
                    <span className={cn("block text-xs font-medium text-foreground mb-0 pb-0")}>
                        {label}
                    </span>
                    <AnimatePresence>
                        {autofillData?.confidence && (
                            <ConfidenceBadge confidence={autofillData.confidence} />
                        )}
                    </AnimatePresence>
                </div>

                <AnimatePresence>
                    {autofillData?.value && (
                        <motion.div
                            initial={animations.buttons.initial}
                            animate={animations.buttons.animate}
                            exit={animations.buttons.exit}
                            transition={animations.buttons.transition}
                            className="flex items-center gap-1"
                        >
                            {autofillData?.generating ? (
                                <ActionButton
                                    icon={<Loader2 className="animate-spin" />}
                                    title="Generating..."
                                    disabled
                                />
                            ) : (

                                <ActionButton
                                    icon={<RefreshCwIcon />}
                                    title="Try another"
                                    onClick={() => actionCallback!(fieldKey, 'retry')}
                                    disabled={disabled}
                                    variant="default"
                                    rotateIcon
                                />

                            )}
                            <ActionButton
                                icon={<CheckIcon />}
                                title="Keep this"
                                onClick={() => actionCallback!(fieldKey, 'accept')}
                                disabled={disabled}
                                variant="success"
                            />
                            <ActionButton
                                icon={<X />}
                                title="Reject this"
                                onClick={() => actionCallback!(fieldKey, 'reject')}
                                disabled={disabled}
                                variant="destructive"
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {enhancedChildren}
        </div>
    )
}

// Action Button Component
const ActionButton: React.FC<{
    icon: React.ReactNode
    onClick?: () => void
    rotateIcon?: boolean
    disabled?: boolean
    variant?: 'default' | 'success' | 'destructive'
    title?: string
}> = ({ icon, onClick, rotateIcon, disabled, variant = 'default', title }) => (
    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <Button
            size="icon"
            title={title}
            variant="ghost"
            className={cn(
                "h-6 px-2",
                variant === 'default' && "text-primary hover:text-primary",
                variant === 'success' && "text-green-600 hover:text-green-700",
                variant === 'destructive' && "text-red-600 hover:text-red-700"
            )}
            onClick={onClick}
            disabled={disabled}
        >
            {rotateIcon ? (
                <motion.div
                    whileHover={{ rotate: 180 }}
                    transition={{ duration: 0.3 }}
                >
                    {icon}
                </motion.div>
            ) : (
                icon
            )}

        </Button>
    </motion.div>
)

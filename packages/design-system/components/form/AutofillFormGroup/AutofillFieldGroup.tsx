"use client"

import React, { useEffect, useState } from "react"
import { cn } from "../../../"
import { Button } from "../../"
import { CheckIcon, RefreshCwIcon } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  ConfidenceBadge, 
  AnimatedFieldWrapper,
  animations 
} from "./AutofillAnimations"

interface AutofillFieldGroupProps {
    fieldKey: string
    label: string
    children: React.ReactNode
    autofillSuggestion?: {
        value: string | number
        confidence: number
        actionCallback?: (fieldKey: string, action: 'accept' | 'retry' | 'reject') => void
    }
}

export function AutofillFieldGroup({ 
    fieldKey, 
    label, 
    children, 
    autofillSuggestion 
}: AutofillFieldGroupProps) {
    const [showSparkles, setShowSparkles] = useState(false)

    useEffect(() => {
        if (autofillSuggestion?.value) {
            setShowSparkles(true)
            const timer = setTimeout(() => setShowSparkles(false), 3000)
            return () => clearTimeout(timer)
        }
    }, [autofillSuggestion?.value])

    const enhancedChildren = React.Children.map(children, (child) => {
        if (React.isValidElement(child) && autofillSuggestion?.value) {
            return (
                <AnimatedFieldWrapper 
                    showSparkles={showSparkles} 
                    hasValue={!!autofillSuggestion}
                >
                    {React.cloneElement(child as React.ReactElement<any>, {
                        className: cn(
                            (child.props as any).className,
                            "border-green-500 focus:border-green-600",
                            "shadow-green-200/50 shadow-sm",
                            "transition-all duration-300"
                        ),
                        value: autofillSuggestion.value,
                    })}
                </AnimatedFieldWrapper>
            )
        }
        return child
    })

    return (
        <div className="flex flex-col space-y-2">
            <div className="flex items-center my-2 justify-between">
                <div className="flex items-center gap-2">
                    <span className={cn("text-sm font-medium text-gray-700")}>
                        {label}
                    </span>
                    <AnimatePresence>
                        {autofillSuggestion && (
                            <ConfidenceBadge confidence={autofillSuggestion.confidence} />
                        )}
                    </AnimatePresence>
                </div>
                
                <AnimatePresence>
                    {autofillSuggestion?.actionCallback && (
                        <motion.div
                            initial={animations.buttons.initial}
                            animate={animations.buttons.animate}
                            exit={animations.buttons.exit}
                            transition={animations.buttons.transition}
                            className="flex items-center gap-1"
                        >
                            <ActionButton
                                icon={<RefreshCwIcon className="h-3 w-3 mr-1" />}
                                label="Try another"
                                onClick={() => autofillSuggestion.actionCallback!(fieldKey, 'retry')}
                                rotateIcon
                            />
                            <ActionButton
                                icon={<CheckIcon className="h-3 w-3 mr-1" />}
                                label="Keep this"
                                onClick={() => autofillSuggestion.actionCallback!(fieldKey, 'accept')}
                                variant="success"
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
    label: string
    onClick: () => void
    rotateIcon?: boolean
    variant?: 'default' | 'success'
}> = ({ icon, label, onClick, rotateIcon, variant = 'default' }) => (
    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <Button
            size="sm"
            variant="ghost"
            className={cn(
                "h-6 px-2",
                variant === 'success' && "text-green-600 hover:text-green-700 hover:bg-green-50"
            )}
            onClick={onClick}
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
            {label}
        </Button>
    </motion.div>
)

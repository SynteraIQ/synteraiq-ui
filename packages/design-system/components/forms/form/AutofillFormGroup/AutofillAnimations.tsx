"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles } from "lucide-react"
import { cn } from "../../../../utils"

// Animation variants
export const animations = {
  badge: {
    initial: { opacity: 0, scale: 0.8, x: -20 },
    animate: { opacity: 1, scale: 1, x: 0 },
    exit: { opacity: 0, scale: 0.8 },
    transition: { type: "spring" as const, stiffness: 500, damping: 30 }
  },
  buttons: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
    transition: { type: "spring" as const, stiffness: 400, damping: 25 }
  },
  field: {
    initial: { opacity: 0.8, scale: 0.98 },
    animate: { opacity: 1, scale: 1 },
    transition: { type: "spring" as const, stiffness: 300, damping: 20 }
  },
  sparkle: {
    animate: { rotate: [0, 15, -15, 0] as number[] },
    transition: { duration: 2, repeat: Infinity, repeatDelay: 3 }
  },
  glow: {
    animate: {
      opacity: [0.2, 0.3, 0.2] as number[],
      boxShadow: [
        "0 0 0 0 rgba(59, 130, 246, 0)",
        "0 0 10px 2px rgba(59, 130, 246, 0.15)",
        "0 0 0 0 rgba(59, 130, 246, 0)"
      ] as string[]
    },
    transition: { duration: 2, repeat: Infinity, repeatDelay: 2 }
  }
}

// Confidence Badge Component
export const ConfidenceBadge: React.FC<{ confidence: number | unknown }> = ({ confidence }) => {

  if (typeof confidence !== 'number') {
    return null
  }

  return (
    <motion.span
      initial={animations.badge.initial}
      animate={animations.badge.animate}
      exit={animations.badge.exit}
      transition={animations.badge.transition}
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
        "bg-primary/10 text-primary border border-primary/20",
        "shadow-sm"
      )}
    >
      <motion.div
        animate={animations.sparkle.animate}
        transition={animations.sparkle.transition}
      >
        <Sparkles className="w-3 h-3 mr-1" />
      </motion.div>
      {Math.round(confidence)}% confidence
    </motion.span>
  )
}

// Sparkle Particles Component
export const SparkleParticles: React.FC = () => (
  <>
    {[...Array(6)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute pointer-events-none"
        initial={{
          opacity: 0,
          scale: 0,
          x: Math.random() * 100 - 50,
          y: Math.random() * 40 - 20
        }}
        animate={{
          opacity: [0, 1, 0],
          scale: [0, 1.5, 0],
          y: [0, -30, -50]
        }}
        transition={{
          duration: 1.5,
          delay: i * 0.1,
          ease: "easeOut"
        }}
        style={{
          left: `${20 + i * 15}%`,
          top: '50%'
        }}
      >
        <Sparkles className={cn(
          "w-3 h-3",
          i % 3 === 0 ? "text-yellow-400" :
            i % 3 === 1 ? "text-blue-400" : "text-purple-400"
        )} />
      </motion.div>
    ))}
  </>
)

// Shimmer Effect Component
export const ShimmerEffect: React.FC = () => (
  <motion.div
    className="absolute inset-0 pointer-events-none overflow-hidden rounded-md"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
  >
    <motion.div
      className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-primary/10 to-transparent"
      animate={{ x: ['0%', '200%'] }}
      transition={{ duration: 1, ease: "easeOut" }}
    />
  </motion.div>
)

// Glow Effect Component
export const GlowEffect: React.FC = () => (
  <motion.div
    className="absolute inset-0 rounded-md pointer-events-none"
    initial={{ opacity: 0 }}
    animate={animations.glow.animate}
    transition={animations.glow.transition}
  />
)

// Field Wrapper Component
export const AnimatedFieldWrapper: React.FC<{
  children: React.ReactNode
  showSparkles: boolean
  hasValue: boolean
}> = ({ children, showSparkles, hasValue }) => (
  <motion.div
    initial={animations.field.initial}
    animate={animations.field.animate}
    transition={animations.field.transition}
    className="relative"
  >
    <AnimatePresence>
      {showSparkles && <SparkleParticles />}
    </AnimatePresence>

    <AnimatePresence>
      {showSparkles && <ShimmerEffect />}
    </AnimatePresence>

    {children}

    {hasValue && <GlowEffect />}
  </motion.div>
)
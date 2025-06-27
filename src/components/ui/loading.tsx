"use client"

import { motion } from "framer-motion"

interface LoadingProps {
  text?: string
  className?: string
  hideText?: boolean
}

export function Loading({ text = "Loading...", className, hideText }: LoadingProps) {
  return (
    <div className={`flex flex-col items-center justify-center min-h-[200px] w-full ${className}`}>
      <motion.div
        className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full"
        animate={{
          rotate: 360,
        }}
        initial={{
          rotate: 0,
        }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 1,
        }}
      />
      {!hideText && <p className="mt-4 text-xl font-semibold">{text}</p>}
    </div>
  )
} 
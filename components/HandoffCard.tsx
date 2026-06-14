'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Loader2 } from 'lucide-react'

interface HandoffCardProps {
  targetAgentName: string
}

export function HandoffCard({ targetAgentName }: HandoffCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-sm my-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 flex items-center gap-3"
    >
      <Loader2 className="h-4 w-4 text-blue-500 animate-spin shrink-0" aria-hidden="true" />
      <div>
        <p className="text-sm font-medium text-blue-800">Handing off...</p>
        <p className="text-xs text-blue-600">Switching to <strong>{targetAgentName}</strong></p>
      </div>
      <ArrowRight className="h-4 w-4 text-blue-400 ml-auto shrink-0" />
    </motion.div>
  )
}

'use client'

import { motion } from 'framer-motion'
import { Wrench } from 'lucide-react'

interface ToolResultCardProps {
  name: string
  result: string
}

function formatResult(raw: string): string {
  try {
    const parsed = JSON.parse(raw)
    return JSON.stringify(parsed, null, 2)
  } catch {
    return raw
  }
}

export function ToolResultCard({ name, result }: ToolResultCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mt-2 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden text-xs"
    >
      <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 border-b border-slate-200">
        <Wrench className="h-3 w-3 text-slate-500" />
        <span className="font-medium text-slate-600">{name.replace(/_/g, ' ')}</span>
      </div>
      <pre className="px-3 py-2 text-slate-700 whitespace-pre-wrap break-words max-h-48 overflow-y-auto">
        {formatResult(result)}
      </pre>
    </motion.div>
  )
}

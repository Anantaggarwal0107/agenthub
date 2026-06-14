'use client'

import type { AgentCategory } from '@/lib/types'

const CATEGORIES: AgentCategory[] = ['All', 'General', 'Assistant', 'Research', 'Coding', 'Creative']

interface FilterChipsProps {
  active: AgentCategory
  onChange: (category: AgentCategory) => void
}

export function FilterChips({ active, onChange }: FilterChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onChange(cat)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            active === cat
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}

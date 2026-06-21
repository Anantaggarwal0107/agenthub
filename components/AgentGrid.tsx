import { AgentCard } from './AgentCard'
import type { Agent } from '@/lib/types'

interface AgentGridProps {
  agents: Agent[]
  loading?: boolean
  onLoadDemo?: () => void
  loadingDemo?: boolean
}

function SkeletonCard() {
  return (
    <div className="flex flex-col h-full rounded-lg border border-slate-200 bg-white p-4 animate-pulse">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="h-5 w-2/3 rounded bg-slate-200" />
        <div className="h-5 w-16 rounded-full bg-slate-200" />
      </div>
      <div className="flex-1 space-y-2">
        <div className="h-3 w-full rounded bg-slate-200" />
        <div className="h-3 w-5/6 rounded bg-slate-200" />
        <div className="h-3 w-4/6 rounded bg-slate-200" />
      </div>
      <div className="mt-4 flex gap-1">
        <div className="h-5 w-16 rounded-full bg-slate-200" />
        <div className="h-5 w-20 rounded-full bg-slate-200" />
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="h-7 w-16 rounded bg-slate-200" />
        <div className="h-7 w-16 rounded bg-slate-200" />
      </div>
    </div>
  )
}

export function AgentGrid({ agents, loading, onLoadDemo, loadingDemo }: AgentGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (agents.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-500 text-lg">No agents found.</p>
        <p className="text-slate-400 text-sm mt-1">Try a different search or category.</p>
        {onLoadDemo && (
          <button
            type="button"
            onClick={onLoadDemo}
            disabled={loadingDemo}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-60 transition-colors"
          >
            {loadingDemo ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Loading demo agents…
              </>
            ) : (
              'Load Demo Agents'
            )}
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {agents.map((agent) => (
        <AgentCard key={agent.id} agent={agent} />
      ))}
    </div>
  )
}

import { AgentCard } from './AgentCard'
import type { Agent } from '@/lib/types'

interface AgentGridProps {
  agents: Agent[]
}

export function AgentGrid({ agents }: AgentGridProps) {
  if (agents.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-500 text-lg">No agents found.</p>
        <p className="text-slate-400 text-sm mt-1">Try a different search or category.</p>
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

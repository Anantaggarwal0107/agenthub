import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AgentGrid } from '@/components/AgentGrid'
import type { Agent } from '@/lib/types'

export default async function StarredPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: stars, error: starsError } = await supabase
    .from('stars')
    .select(`
      agent:agent_id (
        id, user_id, name, description, category, system_prompt, model, tools, delegate_to, is_public, created_at
      )
    `)
    .eq('user_id', user.id)

  if (starsError) {
    console.error('Failed to fetch starred agents:', starsError.message)
  }

  const rawAgents = (stars ?? [])
    .map((s) => (Array.isArray(s.agent) ? s.agent[0] : s.agent) as Agent | null)
    .filter((a): a is Agent => Boolean(a))

  const agentIds = rawAgents.map((a) => a.id)

  let starCounts: Record<string, number> = {}
  if (agentIds.length > 0) {
    const { data: counts } = await supabase
      .from('agent_star_counts')
      .select('agent_id, stars')
      .in('agent_id', agentIds)
    if (counts) {
      for (const row of counts) {
        starCounts[row.agent_id] = row.stars ?? 0
      }
    }
  }

  const agents: Agent[] = rawAgents.map((a) => ({
    ...a,
    is_starred: true,
    star_count: starCounts[a.id] ?? 0,
  }))

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center gap-3">
          <Link href="/" className="text-slate-500 hover:text-slate-900 text-sm">
            ← Home
          </Link>
          <h1 className="text-lg font-semibold text-slate-900">Starred Agents</h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {agents.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-500 text-lg mb-2">No starred agents yet.</p>
            <p className="text-slate-400 text-sm mb-6">
              Browse the marketplace and star agents you like.
            </p>
            <Link href="/" className="text-blue-600 hover:underline font-medium text-sm">
              Browse agents
            </Link>
          </div>
        ) : (
          <AgentGrid agents={agents} />
        )}
      </main>
    </div>
  )
}

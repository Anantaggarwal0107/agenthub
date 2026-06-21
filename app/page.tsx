'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SearchBar } from '@/components/SearchBar'
import { FilterChips } from '@/components/FilterChips'
import { AgentGrid } from '@/components/AgentGrid'
import type { Agent, AgentCategory } from '@/lib/types'

export default function BrowsePage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<AgentCategory>('All')
  const [loadingDemo, setLoadingDemo] = useState(false)
  const [demoError, setDemoError] = useState<string | null>(null)

  const fetchAgents = useCallback(() => {
    setLoading(true)
    setError(null)
    fetch('/api/agents')
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load agents')
        return r.json()
      })
      .then((data) => {
        setAgents(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch((err: Error) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    fetchAgents()
  }, [fetchAgents])

  const handleLoadDemo = useCallback(async () => {
    setLoadingDemo(true)
    setDemoError(null)
    try {
      const res = await fetch('/api/agents/seed', { method: 'POST' })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? 'Failed to seed demo agents')
      }
      fetchAgents()
    } catch (err: unknown) {
      setDemoError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoadingDemo(false)
    }
  }, [fetchAgents])

  const filtered = useMemo(() => {
    return agents.filter((a) => {
      const matchesSearch =
        !search ||
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.description.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = category === 'All' || a.category === category
      return matchesSearch && matchesCategory
    })
  }, [agents, search, category])

  // Show "Load Demo Agents" when the global list is empty (not just filtered)
  const showLoadDemo = !loading && !error && agents.length === 0

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-900">AgentHub</h1>
          <nav className="flex items-center gap-3">
            <Link href="/my-agents" className="text-sm text-slate-600 hover:text-slate-900">
              My Agents
            </Link>
            <Link href="/starred" className="text-sm text-slate-600 hover:text-slate-900">
              Starred
            </Link>
            <Link href="/agents/create">
              <Button size="sm" className="flex items-center gap-1.5">
                <Plus className="h-4 w-4" />
                New Agent
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="bg-gradient-to-br from-slate-900 to-slate-700 text-white py-12 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-3">Discover AI Agents</h2>
          <p className="text-slate-300 text-lg mb-8">
            Browse, create, and chat with specialized AI agents powered by Groq.
          </p>
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name or description..." />
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <FilterChips active={category} onChange={setCategory} />
        </div>

        {error ? (
          <div className="text-center py-16">
            <p className="text-red-500 text-lg">{error}</p>
            <button
              type="button"
              onClick={fetchAgents}
              className="mt-4 text-sm text-slate-600 underline"
            >
              Try again
            </button>
          </div>
        ) : showLoadDemo ? (
          <div className="text-center py-16">
            <p className="text-slate-500 text-lg font-medium mb-2">No agents yet</p>
            <p className="text-slate-400 text-sm mb-6">
              Get started instantly by loading three demo agents.
            </p>
            <button
              type="button"
              onClick={handleLoadDemo}
              disabled={loadingDemo}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60 transition-colors shadow-sm"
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
            {demoError && (
              <p className="mt-3 text-sm text-red-500">{demoError}</p>
            )}
          </div>
        ) : (
          <>
            {!loading && (
              <p className="text-sm text-slate-500 mb-4">
                {filtered.length} agent{filtered.length !== 1 ? 's' : ''}
                {category !== 'All' ? ` in ${category}` : ''}
                {search ? ` matching "${search}"` : ''}
              </p>
            )}
            <AgentGrid
              agents={filtered}
              loading={loading}
              onLoadDemo={filtered.length === 0 && !loading && agents.length > 0 ? undefined : undefined}
              loadingDemo={loadingDemo}
            />
          </>
        )}
      </main>
    </div>
  )
}

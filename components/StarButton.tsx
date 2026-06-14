'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface StarButtonProps {
  agentId: string
  initialStarred: boolean
  initialCount: number
}

export function StarButton({ agentId, initialStarred, initialCount }: StarButtonProps) {
  const [starred, setStarred] = useState(initialStarred)
  const [count, setCount] = useState(initialCount)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function toggle(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/auth/login')
      return
    }

    setStarred(!starred)
    setCount((c) => (starred ? c - 1 : c + 1))
    setLoading(true)

    try {
      const res = await fetch(`/api/agents/${agentId}/star`, { method: 'POST' })
      const data = await res.json()
      setStarred(data.starred)
      setCount(data.count)
    } catch {
      setStarred(starred)
      setCount(count)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggle}
      disabled={loading}
      className="flex items-center gap-1 px-2"
      aria-label={starred ? 'Unstar agent' : 'Star agent'}
    >
      <Star
        className={`h-4 w-4 transition-colors ${starred ? 'fill-yellow-400 text-yellow-400' : 'text-slate-400'}`}
      />
      <span className="text-xs text-slate-600">{count}</span>
    </Button>
  )
}

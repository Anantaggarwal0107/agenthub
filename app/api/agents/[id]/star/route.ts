// app/api/agents/[id]/star/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function POST(_request: NextRequest, { params }: RouteContext) {
  const { id: agentId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: existingStar } = await supabase
    .from('stars')
    .select('agent_id')
    .eq('user_id', user.id)
    .eq('agent_id', agentId)
    .single()

  if (existingStar) {
    await supabase.from('stars').delete().eq('user_id', user.id).eq('agent_id', agentId)
  } else {
    await supabase.from('stars').insert({ user_id: user.id, agent_id: agentId })
  }

  const { data: countData } = await supabase
    .from('agent_star_counts')
    .select('stars')
    .eq('agent_id', agentId)
    .single()

  return NextResponse.json({
    starred: !existingStar,
    count: Number(countData?.stars ?? 0),
  })
}

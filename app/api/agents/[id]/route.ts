// app/api/agents/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: agent, error } = await supabase
    .from('agents')
    .select(`*, delegate_agent:delegate_to(id, name), star_count:agent_star_counts(stars)`)
    .eq('id', id)
    .single()

  if (error || !agent) {
    return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
  }

  if (!agent.is_public && agent.user_id !== user?.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  let is_starred = false
  if (user) {
    const { data: star } = await supabase
      .from('stars')
      .select('agent_id')
      .eq('user_id', user.id)
      .eq('agent_id', id)
      .single()
    is_starred = !!star
  }

  return NextResponse.json({
    ...agent,
    star_count: agent.star_count?.[0]?.stars ?? 0,
    is_starred,
  })
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: agent } = await supabase
    .from('agents')
    .select('user_id')
    .eq('id', id)
    .single()

  if (!agent || agent.user_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { error } = await supabase.from('agents').delete().eq('id', id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return new NextResponse(null, { status: 204 })
}

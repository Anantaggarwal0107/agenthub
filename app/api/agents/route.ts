// app/api/agents/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search') ?? ''
  const category = searchParams.get('category') ?? ''

  const { data: { user } } = await supabase.auth.getUser()

  let query = supabase
    .from('agents')
    .select(`id, user_id, name, description, category, model, tools, is_public, created_at, star_count:agent_star_counts(stars)`)
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(100)

  if (search) {
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
  }
  if (category && category !== 'All') {
    query = query.eq('category', category)
  }

  const { data: agents, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  let starredIds: Set<string> = new Set()
  if (user) {
    const { data: stars } = await supabase
      .from('stars')
      .select('agent_id')
      .eq('user_id', user.id)
    starredIds = new Set(stars?.map((s) => s.agent_id) ?? [])
  }

  const enriched = (agents ?? []).map((a) => ({
    ...a,
    star_count: (a.star_count as unknown as { stars: number }[])?.[0]?.stars ?? 0,
    is_starred: starredIds.has(a.id),
  }))

  return NextResponse.json(enriched)
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { name, description, category, system_prompt, model, tools, delegate_to, is_public } = body

  if (!name || !description || !system_prompt) {
    return NextResponse.json({ error: 'name, description, and system_prompt are required.' }, { status: 400 })
  }

  const { data: agent, error } = await supabase
    .from('agents')
    .insert({
      user_id: user.id,
      name: name.trim(),
      description: description.trim(),
      category: category ?? 'General',
      system_prompt: system_prompt.trim(),
      model: model ?? 'llama-3.1-8b-instant',
      tools: tools ?? [],
      delegate_to: delegate_to || null,
      is_public: is_public ?? true,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(agent, { status: 201 })
}

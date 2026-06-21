// app/api/agents/seed/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const DEMO_AGENTS = [
  {
    name: 'Code Assistant',
    description: 'Debug code, explain concepts, and get improvement suggestions from an expert software engineer.',
    category: 'Coding',
    system_prompt:
      'You are an expert software engineer. Help users debug code, explain concepts, and suggest improvements. Be concise and practical.',
    model: 'llama-3.1-8b-instant',
    tools: ['calculator'],
    is_public: true,
  },
  {
    name: 'Research Assistant',
    description: 'Search for information, summarize findings, and get well-sourced answers to your questions.',
    category: 'Research',
    system_prompt:
      'You are a research assistant. Search for information, summarize findings, and provide well-sourced answers.',
    model: 'llama-3.1-8b-instant',
    tools: ['web_search'],
    is_public: true,
  },
  {
    name: 'Weather Bot',
    description: 'Check weather conditions and get help planning your day with a friendly weather assistant.',
    category: 'Assistant',
    system_prompt:
      'You are a friendly weather assistant. Help users check weather conditions and plan their day accordingly.',
    model: 'llama-3.1-8b-instant',
    tools: ['weather'],
    is_public: true,
  },
]

export async function POST() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const results: { name: string; status: 'created' | 'skipped' }[] = []

  for (const demo of DEMO_AGENTS) {
    // Check if an agent with this name already exists (owned by this user or any public agent)
    const { data: existing } = await supabase
      .from('agents')
      .select('id, name')
      .eq('name', demo.name)
      .limit(1)
      .maybeSingle()

    if (existing) {
      results.push({ name: demo.name, status: 'skipped' })
      continue
    }

    const { error } = await supabase.from('agents').insert({
      user_id: user.id,
      name: demo.name,
      description: demo.description,
      category: demo.category,
      system_prompt: demo.system_prompt,
      model: demo.model,
      tools: demo.tools,
      delegate_to: null,
      is_public: demo.is_public,
    })

    if (error) {
      return NextResponse.json({ error: `Failed to create "${demo.name}": ${error.message}` }, { status: 500 })
    }

    results.push({ name: demo.name, status: 'created' })
  }

  return NextResponse.json({ results }, { status: 200 })
}

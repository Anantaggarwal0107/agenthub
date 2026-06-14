'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function deleteAgent(agentId: string) {
  const supabase = await createClient()
  await supabase.from('agents').delete().eq('id', agentId)
  redirect('/my-agents')
}

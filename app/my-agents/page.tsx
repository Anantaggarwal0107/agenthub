import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Plus, Trash2, MessageCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { deleteAgent } from './actions'

export default async function MyAgentsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: agents, error: agentsError } = await supabase
    .from('agents')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (agentsError) {
    console.error('Failed to fetch agents:', agentsError.message)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-slate-500 hover:text-slate-900 text-sm">
              ← Home
            </Link>
            <h1 className="text-lg font-semibold text-slate-900">My Agents</h1>
          </div>
          <Link href="/agents/create">
            <Button size="sm" className="flex items-center gap-1.5">
              <Plus className="h-4 w-4" />
              New Agent
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {!agents || agents.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-500 text-lg mb-4">You haven&apos;t created any agents yet.</p>
            <Link href="/agents/create">
              <Button>Create your first agent</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => (
              <Card key={agent.id} className="flex flex-col">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900 leading-tight line-clamp-1">
                      {agent.name}
                    </h3>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {agent.category}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 py-2">
                  <p className="text-sm text-slate-600 line-clamp-2">{agent.description}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${agent.is_public ? 'bg-green-400' : 'bg-slate-400'}`}
                    />
                    <span className="text-xs text-slate-500">
                      {agent.is_public ? 'Public' : 'Private'}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="pt-2 border-t border-slate-100 flex gap-2">
                  <Link href={`/agents/${agent.id}`} className="flex-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full flex items-center gap-1.5"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Chat
                    </Button>
                  </Link>
                  <form action={deleteAgent.bind(null, agent.id)}>
                    <Button
                      variant="ghost"
                      size="sm"
                      type="submit"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      aria-label="Delete agent"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </form>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

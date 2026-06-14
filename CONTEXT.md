# AgentHub — Developer Context Reference

## What Is This?

AgentHub is a full-stack AI agent marketplace built with Next.js 14 (App Router), Supabase (Postgres + RLS), and Groq. Users can browse a public catalog of specialized AI agents, create their own with custom system prompts and tool access, and chat with any agent through a real-time streaming interface backed by Server-Sent Events.

**Resume bullet:** *Built an AI agent marketplace (Next.js 14, Supabase, Groq) with real-time SSE streaming, multi-agent handoff, tool calling (web search / weather / calculator), RLS-enforced auth, and optimistic star UI — deployed end-to-end.*

---

## Architecture

```
Browser
  │
  ├─ GET /                    Browse page (Server Component)
  │    ├─ SearchBar           (Client Component — URL params)
  │    ├─ FilterChips         (Client Component — URL params)
  │    └─ AgentGrid → AgentCard → StarButton (Client — fetch /api/agents/:id/star)
  │
  ├─ GET /agents/[id]         Agent detail / chat (Server + Client)
  │    └─ ChatWindow          (Client Component — SSE consumer)
  │         └─ POST /api/chat → Groq streaming loop → SSE response
  │
  ├─ GET /agents/create       Create agent form (Client Component)
  │    └─ AgentForm           → POST /api/agents
  │
  ├─ GET /my-agents           My agents (Server Component)
  │    └─ deleteAgent         (Server Action — app/my-agents/actions.ts)
  │
  ├─ GET /starred             Starred agents (Server Component)
  │    └─ AgentGrid
  │
  └─ GET /auth/login|signup   Auth pages (Client Components)
       └─ supabase.auth.signInWithPassword / signUp

API Routes (all server-side, never exposed Groq key to browser)
  ├─ GET  /api/agents         list public agents (+ star counts + is_starred)
  ├─ POST /api/agents         create agent (auth required)
  ├─ GET  /api/agents/[id]    get single agent
  ├─ DELETE /api/agents/[id]  delete agent (owner only)
  ├─ POST /api/agents/[id]/star   toggle star
  └─ POST /api/chat           SSE stream: Groq tool-calling loop
```

---

## SSE Event Protocol (`POST /api/chat`)

The chat route returns `Content-Type: text/event-stream`. Each event is a JSON line prefixed with `data: `, terminated by `\n\n`.

| Event type | Payload fields | When emitted |
|------------|---------------|--------------|
| `text_chunk` | `content: string` | Each token from Groq stream |
| `tool_call` | `name: string`, `result: string` | After each tool execution |
| `handoff` | `targetAgentId`, `targetAgentName` | Agent calls `handoff_to_agent` tool |
| `done` | — | Stream complete |
| `error` | `message: string` | Any thrown error |

### Multi-Agent Handoff Sentinel

`lib/tools/handoff.ts` returns `JSON.stringify({ handoff: true, targetAgentId })`. The chat route's tool-calling loop detects the `handoff: true` sentinel after dispatching the `handoff_to_agent` tool call, then emits a `handoff` SSE event and breaks the loop. `ChatWindow` receives the event and re-initiates a new SSE connection to `/api/chat` with the target agent's ID.

---

## Database Schema (Supabase Postgres)

```sql
agents (
  id          uuid PK,
  user_id     uuid FK → auth.users,   -- owner
  name        text,
  description text,
  category    text  default 'General',
  system_prompt text,
  model       text  default 'llama-3.1-8b-instant',
  tools       text[],
  delegate_to uuid FK → agents(id),   -- optional specialist to hand off to
  is_public   boolean default true,
  created_at  timestamptz
)

conversations (id, agent_id, user_id, created_at)
messages      (id, conversation_id, role, content, tool_calls jsonb, created_at)
stars         (user_id, agent_id)  -- composite PK

-- View
agent_star_counts: SELECT agent_id, COUNT(*) AS stars FROM stars GROUP BY agent_id
```

### RLS Policies (summary)

| Table | Policy |
|-------|--------|
| agents | SELECT: `is_public = true`; ALL: `auth.uid() = user_id` |
| conversations | ALL: `auth.uid() = user_id` |
| messages | ALL: via conversation owner check |
| stars | ALL: `auth.uid() = user_id` |

---

## File Map

```
app/
  layout.tsx                  Root layout — Geist font, metadata
  page.tsx                    Browse / home page (Server Component)
  my-agents/
    page.tsx                  User's agents grid (Server Component)
    actions.ts                deleteAgent server action
  starred/
    page.tsx                  Starred agents (Server Component)
  agents/
    [id]/page.tsx             Agent detail + chat (Server + Client)
    create/page.tsx           Create agent form
  auth/
    login/page.tsx
    signup/page.tsx
  api/
    agents/route.ts           GET list, POST create
    agents/[id]/route.ts      GET one, DELETE
    agents/[id]/star/route.ts POST toggle star
    chat/route.ts             POST → SSE stream

components/
  AgentCard.tsx               Card with star button, link to chat
  AgentGrid.tsx               Responsive grid of AgentCards
  AgentForm.tsx               Create agent form (react-hook-form)
  StarButton.tsx              Optimistic star toggle (client)
  SearchBar.tsx               Debounced search input (URL params)
  FilterChips.tsx             Category filter pills (URL params)
  ChatWindow.tsx              SSE consumer, message list, input
  MessageBubble.tsx           Renders user/assistant messages
  ToolResultCard.tsx          Collapsible tool call display
  HandoffCard.tsx             Handoff notification + accept button
  ui/                         shadcn/ui components (button, badge, card, …)

lib/
  types.ts                    Agent, Conversation, Message, UIMessage, SSEEvent
  groq.ts                     Singleton Groq client
  supabase/
    browser.ts                createBrowserClient (singleton)
    server.ts                 async createClient() — uses await cookies()
  tools/
    index.ts                  ALL_TOOL_DEFINITIONS, buildHandoffToolDefinition, dispatch()
    web-search.ts             DuckDuckGo search
    weather.ts                Open-Meteo API
    calculator.ts             Safe eval via Function constructor guard
    handoff.ts                Returns handoff sentinel JSON

middleware.ts                 Protects /my-agents, /agents/create, /starred
supabase/schema.sql           Full schema + RLS (run in Supabase SQL Editor)
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/public key |
| `GROQ_API_KEY` | Yes | Groq API key (server-only, never `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Base URL for auth redirects |

---

## How to Run

```bash
npm install
cp .env.example .env.local   # fill in all four vars
# Run schema.sql in Supabase Dashboard → SQL Editor
npm run dev                  # http://localhost:3000
npm run build                # production build check
```

---

## Key Implementation Patterns

### Next.js 15 Async Cookies (server.ts)

`lib/supabase/server.ts` exports `async function createClient()` because `cookies()` from `next/headers` is now async in Next.js 15. Every server component and server action must call:

```typescript
const supabase = await createClient()
```

### Server Actions (my-agents)

Inline server actions that capture outer scope variables (like `agent.id`) cannot reliably close over loop variables in Next.js. The delete action is extracted to `app/my-agents/actions.ts` with `'use server'` at the module top. The form uses `action={deleteAgent.bind(null, agent.id)}` — a stable bound reference per card.

### Supabase RLS + Server Components

Server components call `supabase.auth.getUser()` (not `getSession()`) to get the authenticated user — this validates the JWT server-side rather than trusting a client cookie. The RLS policies then enforce ownership automatically on all DB queries.

### SSE Streaming Pattern

```typescript
// api/chat/route.ts (simplified)
const encoder = new TextEncoder()
const stream = new ReadableStream({
  async start(controller) {
    const emit = (event: SSEEvent) =>
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`))

    // Tool-calling loop
    while (true) {
      const response = await groq.chat.completions.create({ stream: true, tools, messages })
      // stream text chunks
      for await (const chunk of response) { emit({ type: 'text_chunk', content: delta }) }
      // if tool calls → dispatch → append results → continue loop
      // if handoff sentinel → emit handoff event → break
      // if no tool calls → emit done → break
    }
    controller.close()
  }
})
return new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } })
```

### Optimistic Stars (StarButton)

`StarButton` is a client component that immediately flips its local `starred` state on click, fires `fetch('/api/agents/:id/star', { method: 'POST' })` in the background, and reverts on error. No loading spinner needed for perceived performance.

---

## Gotchas & Decisions

| # | Issue | Decision |
|---|-------|----------|
| 1 | `cookies()` is async in Next.js 15 | `createClient()` is `async`; every consumer must `await` it |
| 2 | Groq API key must stay server-side | All Groq calls are in API routes, never in client components |
| 3 | Supabase `getSession()` trusts client cookie | Use `getUser()` in server components for secure auth check |
| 4 | Inline server actions can't close over loop vars | Extracted to `actions.ts`; use `.bind(null, id)` |
| 5 | Supabase anon key allows reading public agents | RLS `is_public = true` policy — private agents are DB-enforced invisible |
| 6 | Multi-agent handoff needs two SSE streams | ChatWindow detects `handoff` event, re-renders HandoffCard, user clicks to accept, new SSE connection opens with new agent ID |
| 7 | Tool-calling loop could run forever | Loop breaks on `finish_reason === 'stop'`, on handoff sentinel, or after max iterations |

---

## Git History

```
9108e4f fix: AbortController cleanup, SSE loop break, useCallback, stable keys
2696abb feat: chat components (ChatWindow, MessageBubble, ToolResultCard, HandoffCard) + agent detail page
723b560 fix: create page error handling, loading reset, aria labels
e1af2a5 feat: AgentForm component + create agent page
2a31331 fix: StarButton loading race, error state for fetch, button type attrs
c70d22a feat: browse page with AgentCard, SearchBar, FilterChips, AgentGrid
7725945 feat(agenthub): agent CRUD API routes (list, create, get, delete, star)
62ea7cd feat(agenthub): Groq client + SSE chat API route with tool-calling loop
eeb58d7 feat(agenthub): tool implementations (web search, weather, calculator, handoff)
fb3a362 feat(agenthub): auth pages (login/signup) + middleware route protection
89243f6 feat(agenthub): Supabase clients + TypeScript types
97d0b5a feat(agenthub): project scaffold + Supabase schema
6ebccf7 Initial commit from Create Next App
```

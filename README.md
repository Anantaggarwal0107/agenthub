# AgentHub

AI agent marketplace — create specialized agents, give them tools, and chat with them. Agents can hand off conversations to other agents.

## What it does

Build a library of AI agents, each with a custom system prompt, model selection, and set of tools (web search, weather, calculator). Chat with any agent — it can call tools mid-conversation or delegate to a specialist agent. Conversations and messages are persisted per user with Supabase Row-Level Security enforcing strict data isolation.

## Tech Stack

- **Frontend**: Next.js 14, React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes
- **AI**: Groq SDK (llama-3.1-8b-instant, mixtral-8x7b)
- **Database**: Supabase PostgreSQL with Row-Level Security (RLS)
- **Auth**: Supabase email/password
- **Streaming**: Server-Sent Events (SSE)

## Key Technical Features

- **Two-stage tool-calling pipeline** — first LLM call checks for tool use, executes tools, second call generates final response using tool results with full message history
- **Multi-agent delegation** — agents can hand off to specialist agents; delegation tracked in the database
- **Supabase RLS** — row-level security policies on agents, conversations, messages, and stars ensure users only access their own data
- **Dynamic tool configuration** — tools are enabled per-agent via database config; dispatcher filters available tools at inference time
- **Optimistic UI** — star/unstar updates optimistically without waiting for server confirmation

## Running locally

1. Create a Supabase project and run the migrations in `/supabase`
2. Copy `.env.example` to `.env.local` and fill in credentials
3. Run:

```bash
npm install
npm run dev
```

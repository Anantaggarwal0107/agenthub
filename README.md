# AgentHub

An open AI agent marketplace where you can create, browse, and chat with specialized AI agents — all powered by Groq's ultra-fast LLM inference.

## Features

- **Browse & discover** public agents with search and category filtering
- **Create agents** with custom system prompts, tool access, and model choice
- **Chat with agents** via a real-time streaming interface (SSE)
- **Tool calling** — agents can search the web, fetch weather, or do math
- **Multi-agent handoff** — an agent can delegate conversations to a specialist agent
- **Star agents** to save favorites (optimistic UI updates)
- **Auth** via Supabase (email/password with confirmation)
- **Row-level security** — users only see their own private agents

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| UI Components | shadcn/ui, Lucide React |
| Backend | Next.js API Routes (server-side Groq calls) |
| LLM | Groq SDK (llama-3.1-8b-instant, mixtral-8x7b-32768) |
| Auth + DB | Supabase (Postgres + RLS) |
| Streaming | Server-Sent Events (SSE) |

## Quick Start

### 1. Clone and install

```bash
git clone <repo-url>
cd agenthub
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GROQ_API_KEY=gsk_your_groq_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. Set up Supabase

- Create a project at [supabase.com](https://supabase.com)
- Open the SQL Editor and run the full schema from `supabase/schema.sql`
- Enable email auth under Authentication → Providers

### 4. Run the dev server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Available Tools

| Tool | Description | API Key Required |
|------|-------------|-----------------|
| `web_search` | DuckDuckGo search | No |
| `get_weather` | Current weather via Open-Meteo | No |
| `calculator` | Safe math expression evaluator | No |

## Project Structure

```
app/                   # Next.js App Router pages + API routes
  agents/              # Agent detail (chat) + create pages
  auth/                # Login + signup pages
  my-agents/           # User's own agents management
  starred/             # User's starred agents
  api/                 # REST + SSE API routes
components/            # Reusable React components
lib/
  supabase/            # Browser + server Supabase clients
  tools/               # Tool implementations + dispatcher
  groq.ts              # Groq SDK client
  types.ts             # Shared TypeScript interfaces
middleware.ts          # Route protection
supabase/
  schema.sql           # Full database schema with RLS policies
```

## License

MIT

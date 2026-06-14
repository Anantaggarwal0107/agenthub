-- AgentHub Database Schema
-- Run this in Supabase Dashboard → SQL Editor

-- agents table
create table agents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  description text not null,
  category text not null default 'General',
  system_prompt text not null,
  model text not null default 'llama-3.1-8b-instant',
  tools text[] not null default '{}',
  delegate_to uuid references agents(id),
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

-- conversations table
create table conversations (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid references agents(id) on delete cascade not null,
  user_id uuid references auth.users not null,
  created_at timestamptz not null default now()
);

-- messages table
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete cascade not null,
  role text not null check (role in ('user','assistant','tool')),
  content text not null,
  tool_calls jsonb,
  created_at timestamptz not null default now()
);

-- stars table
create table stars (
  user_id uuid references auth.users not null,
  agent_id uuid references agents(id) on delete cascade not null,
  primary key (user_id, agent_id)
);

-- star_counts view
create view agent_star_counts as
  select agent_id, count(*) as stars from stars group by agent_id;

-- RLS
alter table agents enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table stars enable row level security;

create policy "Public agents readable by all" on agents for select using (is_public = true);
create policy "Own agents full access" on agents for all using (auth.uid() = user_id);
create policy "Own conversations" on conversations for all using (auth.uid() = user_id);
create policy "Own messages via conversation" on messages for all using (
  exists (select 1 from conversations c where c.id = messages.conversation_id and c.user_id = auth.uid())
);
create policy "Stars own" on stars for all using (auth.uid() = user_id);

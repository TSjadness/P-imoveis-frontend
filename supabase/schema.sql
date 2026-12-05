-- Estrutura do banco para DATA_PROVIDER=supabase.
-- Como aplicar: Supabase > SQL Editor > cole este arquivo inteiro > Run. Pode rodar de novo sem problema
-- (tudo usa "if not exists"). Passo a passo completo: src/lib/data/supabase/README.md.
--
-- Segurança: o site acessa o banco SOMENTE pelo servidor, com a service role key. O RLS fica ligado em todas as
-- tabelas e NÃO há nenhuma política, então a chave anônima (que é pública) não lê nem escreve nada.

-- Configurações do site: uma linha só (id = 1), com o objeto SiteSettings inteiro em `data`.
create table if not exists public.site_settings (
  id          int primary key default 1 check (id = 1),
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);

-- Depoimentos. `position` mantém a ordem de criação.
create table if not exists public.testimonials (
  id        text primary key,
  position  bigint generated always as identity,
  data      jsonb not null
);

-- Imóveis. O imóvel público inteiro fica em `data`; o endereço privado fica em coluna própria,
-- fora do jsonb, para que as leituras públicas nunca o selecionem.
create table if not exists public.properties (
  id               text primary key,
  slug             text not null unique,
  code             text not null unique,
  published        boolean not null default false,
  address_private  text,
  data             jsonb not null,
  created_at       timestamptz not null,
  updated_at       timestamptz not null
);
create index if not exists properties_published_idx on public.properties (published);
create index if not exists properties_updated_idx on public.properties (updated_at desc);

-- Mensagens do formulário de contato.
create table if not exists public.leads (
  id          text primary key,
  status      text not null,
  created_at  timestamptz not null,
  data        jsonb not null
);
create index if not exists leads_status_idx on public.leads (status, created_at desc);

-- Propostas do formulário "Anuncie". O endereço fica dentro de `data`, então a tabela inteira é privada.
create table if not exists public.capture_proposals (
  id          text primary key,
  status      text not null,
  created_at  timestamptz not null,
  data        jsonb not null
);
create index if not exists capture_proposals_status_idx on public.capture_proposals (status, created_at desc);

-- Metadados dos arquivos enviados (o binário fica no bucket "media" do Storage).
create table if not exists public.media (
  id            text primary key,
  file_name     text not null,
  content_type  text not null,
  size          bigint not null,
  path          text not null,
  created_at    timestamptz not null
);

-- RLS ligado, sem políticas: só a service role (servidor) acessa.
alter table public.site_settings     enable row level security;
alter table public.testimonials      enable row level security;
alter table public.properties        enable row level security;
alter table public.leads             enable row level security;
alter table public.capture_proposals enable row level security;
alter table public.media             enable row level security;

-- Bucket privado dos uploads (fotos de imóveis, do corretor, logo e das captações).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;
